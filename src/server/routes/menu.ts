import { Hono } from 'hono';
import type { UiResponse } from '@devvit/web/shared';
import { context } from '@devvit/web/server';
import { getTodayKey, generateTarget } from '../puzzle.js';
import { getPuzzleTarget, setPuzzleTarget, hasPostedToday, markPostedToday } from '../redis.js';
import { createPost } from '../core/post.js';

export const menu = new Hono();

menu.post('/post-today', async (c) => {
  const today = getTodayKey();

  if (await hasPostedToday(today)) {
    return c.json<UiResponse>({ showToast: "Today's puzzle is already posted!" }, 200);
  }

  try {
    let target = await getPuzzleTarget(today);
    if (!target) {
      target = generateTarget(today);
      await setPuzzleTarget(today, target);
    }

    const post = await createPost(today);
    await markPostedToday(today);

    return c.json<UiResponse>(
      {
        navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${post.id}`,
      },
      200
    );
  } catch (error) {
    console.error(`Error creating post: ${error}`);
    return c.json<UiResponse>({ showToast: 'Failed to create post' }, 400);
  }
});
