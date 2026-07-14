import { Hono } from 'hono';
import type { UiResponse } from '@devvit/web/shared';
import { context } from '@devvit/web/server';
import { ensureTodaysPost } from '../core/post.js';

export const menu = new Hono();

menu.post('/post-today', async (c) => {
  try {
    const { post } = await ensureTodaysPost();

    if (!post) {
      return c.json<UiResponse>({ showToast: "Today's puzzle is already posted!" }, 200);
    }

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
