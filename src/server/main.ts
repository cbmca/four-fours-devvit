import { Devvit } from '@devvit/public-api';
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
    return context.ui.webView({
      id: 'four-fours-webview',
      url: 'index.html',
      onMessage: async (message: ClientMessage) => {
        const today = getTodayKey();

        if (message.type === 'INIT') {
          const [target, user, leaderboard] = await Promise.all([
            getPuzzleTarget(context.redis, today),
            context.reddit.getCurrentUser(),
            getLeaderboard(context.redis, today),
          ]);

          const username = user?.username ?? 'anonymous';
          const myScore = await getScore(context.redis, today, username);

          const response: ServerMessage = {
            type: 'INIT_RESPONSE',
            target: target ?? generateTarget(today),
            date: today,
            username,
            leaderboard,
            alreadySolved: !!myScore,
            myScore: myScore ?? undefined,
          };

          context.ui.webView.postMessage('four-fours-webview', response);
        }

        if (message.type === 'SOLVE') {
          const user = await context.reddit.getCurrentUser();
          const username = user?.username ?? 'anonymous';
          const target = await getPuzzleTarget(context.redis, today);

          // Check not already solved
          const existing = await getScore(context.redis, today, username);
          if (existing) {
            const response: ServerMessage = {
              type: 'SOLVE_RESPONSE',
              success: false,
              rank: 0,
              leaderboard: await getLeaderboard(context.redis, today),
              error: 'Already solved today',
            };
            context.ui.webView.postMessage('four-fours-webview', response);
            return;
          }

          // TODO: server-side expression validation (re-implement parser in server
          // for anti-cheat in a future phase — for v1, trust the client)
          const now = Date.now();
          const entry = {
            username,
            solvedAt: new Date(now).toISOString(),
            timeMs: now, // client should send actual elapsed ms in SOLVE message — refine in Phase 4
            operators: 0, // refine in Phase 4
            attempts: 1,
          };

          await saveScore(context.redis, today, entry);
          const leaderboard = await getLeaderboard(context.redis, today);
          const rank = leaderboard.findIndex((e) => e.username === username) + 1;

          const response: ServerMessage = {
            type: 'SOLVE_RESPONSE',
            success: true,
            rank,
            leaderboard,
          };

          context.ui.webView.postMessage('four-fours-webview', response);
        }
      },
      size: 'tall',
    });
  },
});

export default Devvit;
