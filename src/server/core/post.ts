import { context, reddit } from '@devvit/web/server';
import { getTodayKey, generateTarget } from '../puzzle.js';
import { getPuzzleTarget, setPuzzleTarget, hasPostedToday, markPostedToday } from '../redis.js';

export async function createPost(today: string) {
  const { subredditName } = context;
  if (!subredditName) {
    throw new Error('subredditName is required');
  }

  return await reddit.submitCustomPost({
    subredditName,
    title: `Four Fours — ${today} | Daily Math Puzzle`,
  });
}

type CreatedPost = Awaited<ReturnType<typeof createPost>>;

/**
 * Idempotent: safe to call from both the scheduler and the manual mod menu
 * action. Only ever creates one post per day, guarded by the `posted:{date}`
 * Redis key.
 */
export async function ensureTodaysPost(): Promise<{ post: CreatedPost | null; today: string }> {
  const today = getTodayKey();

  if (await hasPostedToday(today)) {
    return { post: null, today };
  }

  let target = await getPuzzleTarget(today);
  if (!target) {
    target = generateTarget(today);
    await setPuzzleTarget(today, target);
  }

  const post = await createPost(today);
  await markPostedToday(today);

  return { post, today };
}
