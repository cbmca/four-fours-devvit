import { Hono } from 'hono';
import { reddit } from '@devvit/web/server';
import { getTodayKey, generateTarget } from '../puzzle.js';
import { getPuzzleTarget, getScore, saveScore, getLeaderboard } from '../redis.js';
import { validateExpression, countOperators } from '../../shared/game/validator.js';
import type { InitResponse, SolveRequest, SolveResponse } from '../../shared/api.js';

export const api = new Hono();

api.get('/init', async (c) => {
  const today = getTodayKey();

  const [target, username, leaderboard] = await Promise.all([
    getPuzzleTarget(today),
    reddit.getCurrentUsername(),
    getLeaderboard(today),
  ]);

  const resolvedUsername = username ?? 'anonymous';
  const myScore = await getScore(today, resolvedUsername);

  return c.json<InitResponse>({
    target: target ?? generateTarget(today),
    date: today,
    username: resolvedUsername,
    leaderboard,
    alreadySolved: !!myScore,
    myScore: myScore ?? undefined,
  });
});

api.post('/solve', async (c) => {
  const today = getTodayKey();
  const body = await c.req.json<SolveRequest>();

  const username = (await reddit.getCurrentUsername()) ?? 'anonymous';

  const existing = await getScore(today, username);
  if (existing) {
    return c.json<SolveResponse>({
      success: false,
      error: 'Already solved today',
      leaderboard: await getLeaderboard(today),
    });
  }

  const target = (await getPuzzleTarget(today)) ?? generateTarget(today);
  const validation = validateExpression(body.expression, target);
  if (!validation.valid || !validation.solves) {
    return c.json<SolveResponse>({
      success: false,
      error: validation.error ?? `Expression evaluates to ${validation.value}, not ${target}`,
      leaderboard: await getLeaderboard(today),
    });
  }

  const entry = {
    username,
    solvedAt: new Date().toISOString(),
    timeMs: body.timeMs,
    operators: countOperators(body.expression),
    attempts: 1,
  };

  await saveScore(today, entry);
  const leaderboard = await getLeaderboard(today);
  const rank = leaderboard.findIndex((e) => e.username === username) + 1;

  return c.json<SolveResponse>({ success: true, rank, leaderboard });
});
