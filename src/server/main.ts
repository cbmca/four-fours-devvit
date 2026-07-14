import { Devvit, useWebView } from '@devvit/public-api';
import { getTodayKey, generateTarget } from './puzzle.js';
import {
  getPuzzleTarget,
  setPuzzleTarget,
  hasPostedToday,
  markPostedToday,
  getScore,
  saveScore,
  getLeaderboard,
} from './redis.js';
import type { ClientMessage, ServerMessage } from './types.js';
import { validateExpression, countOperators } from '../shared/game/validator.js';

Devvit.configure({
  redditAPI: true,
  redis: true,
  realtime: false,
});

// ─── Scheduler: rotate daily puzzle at midnight UTC ───────────────────────────
Devvit.addSchedulerJob({
  name: 'rotate_daily_puzzle',
  onRun: async (_, context) => {
    const today = getTodayKey();
    const target = generateTarget(today);
    await setPuzzleTarget(context.redis, today, target);
    console.log(`[scheduler] Set puzzle for ${today}: target=${target}`);
  },
});

// ─── Menu action: mod posts today's puzzle ────────────────────────────────────
Devvit.addMenuItem({
  label: "Post Today's Four Fours",
  location: 'subreddit',
  forUserType: 'moderator',
  onPress: async (_, context) => {
    const today = getTodayKey();

    // Guard against duplicate posts
    if (await hasPostedToday(context.redis, today)) {
      context.ui.showToast("Today's puzzle is already posted!");
      return;
    }

    // Ensure target exists (scheduler may not have run yet on first day)
    let target = await getPuzzleTarget(context.redis, today);
    if (!target) {
      target = generateTarget(today);
      await setPuzzleTarget(context.redis, today, target);
    }

    const subredditName = (await context.reddit.getCurrentSubreddit()).name;

    await context.reddit.submitPost({
      subredditName,
      title: `Four Fours — ${today} | Daily Math Puzzle`,
      preview: Devvit.createElement('blocks', {
        children: [
          Devvit.createElement('vstack', {
            alignment: 'center middle',
            children: [
              Devvit.createElement('text', {
                size: 'xxlarge',
                weight: 'bold',
                children: '🔢 Four Fours',
              }),
              Devvit.createElement('text', {
                size: 'large',
                children: 'Loading puzzle...',
              }),
            ],
          }),
        ],
      }),
    });

    await markPostedToday(context.redis, today);
    context.ui.showToast(`Posted today's puzzle! Target: ${target}`);
  },
});

// ─── Custom post: webview entry point ─────────────────────────────────────────
Devvit.addCustomPostType({
  name: 'Four Fours',
  render: (context) => {
    const webView = useWebView<ClientMessage, ServerMessage>({
      url: 'index.html',
      onMessage: async (message, hook) => {
        const today = getTodayKey();

        if (message.type === 'INIT') {
          const [target, user, leaderboard] = await Promise.all([
            getPuzzleTarget(context.redis, today),
            context.reddit.getCurrentUser(),
            getLeaderboard(context.redis, today),
          ]);

          const username = user?.username ?? 'anonymous';
          const myScore = await getScore(context.redis, today, username);

          hook.postMessage({
            type: 'INIT_RESPONSE',
            target: target ?? generateTarget(today),
            date: today,
            username,
            leaderboard,
            alreadySolved: !!myScore,
            myScore: myScore ?? undefined,
          });
        }

        if (message.type === 'SOLVE') {
          const user = await context.reddit.getCurrentUser();
          const username = user?.username ?? 'anonymous';

          // Check not already solved
          const existing = await getScore(context.redis, today, username);
          if (existing) {
            hook.postMessage({
              type: 'SOLVE_RESPONSE',
              success: false,
              rank: 0,
              leaderboard: await getLeaderboard(context.redis, today),
              error: 'Already solved today',
            });
            return;
          }

          const target = (await getPuzzleTarget(context.redis, today)) ?? generateTarget(today);
          const validation = validateExpression(message.expression, target);
          if (!validation.valid || !validation.solves) {
            hook.postMessage({
              type: 'SOLVE_RESPONSE',
              success: false,
              rank: 0,
              leaderboard: await getLeaderboard(context.redis, today),
              error: validation.error ?? `Expression evaluates to ${validation.value}, not ${target}`,
            });
            return;
          }

          const entry = {
            username,
            solvedAt: new Date().toISOString(),
            timeMs: message.timeMs,
            operators: countOperators(message.expression),
            attempts: 1,
          };

          await saveScore(context.redis, today, entry);
          const leaderboard = await getLeaderboard(context.redis, today);
          const rank = leaderboard.findIndex((e) => e.username === username) + 1;

          hook.postMessage({
            type: 'SOLVE_RESPONSE',
            success: true,
            rank,
            leaderboard,
          });
        }
      },
    });

    return Devvit.createElement('vstack', {
      height: 'fill',
      width: 'fill',
      alignment: 'center middle',
      gap: 'medium',
      children: [
        Devvit.createElement('text', {
          size: 'xxlarge',
          weight: 'bold',
          children: '🔢 Four Fours',
        }),
        Devvit.createElement('text', {
          size: 'medium',
          color: 'neutral-content-weak',
          children: 'Daily math puzzle — four 4s, one target.',
        }),
        Devvit.createElement('button', {
          appearance: 'primary',
          onPress: () => webView.mount(),
          children: 'Play',
        }),
      ],
    });
  },
});

export default Devvit;
