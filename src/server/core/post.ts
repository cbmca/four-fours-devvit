import { context, reddit } from '@devvit/web/server';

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
