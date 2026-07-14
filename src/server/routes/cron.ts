import { Hono } from 'hono';
import type { TaskResponse } from '@devvit/web/server';
import { getTodayKey, generateTarget } from '../puzzle.js';
import { setPuzzleTarget } from '../redis.js';

export const cron = new Hono();

cron.post('/rotate-daily-puzzle', async (c) => {
  const today = getTodayKey();
  const target = generateTarget(today);
  await setPuzzleTarget(today, target);
  console.log(`[scheduler] Set puzzle for ${today}: target=${target}`);
  return c.json<TaskResponse>({ status: 'ok' }, 200);
});
