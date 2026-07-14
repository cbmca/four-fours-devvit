import { Hono } from 'hono';
import type { TaskResponse } from '@devvit/web/server';
import { ensureTodaysPost } from '../core/post.js';

export const cron = new Hono();

cron.post('/rotate-daily-puzzle', async (c) => {
  try {
    const { post, today } = await ensureTodaysPost();
    console.log(
      post ? `[scheduler] Created daily post ${post.id} for ${today}` : `[scheduler] Daily post for ${today} already existed`
    );
    return c.json<TaskResponse>({ status: 'ok' }, 200);
  } catch (error) {
    console.error(`[scheduler] Failed to create daily post: ${error}`);
    return c.json<TaskResponse>({ status: 'error' }, 500);
  }
});
