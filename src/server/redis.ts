import type { RedisClient } from '@devvit/public-api';
import type { DateKey, ScoreEntry, LeaderboardEntry } from './types.js';

// ─── Key constants ────────────────────────────────────────────────────────────
// Never hardcode these strings outside this file.
export const KEYS = {
  puzzle: (date: DateKey) => `puzzle:${date}`,
  posted: (date: DateKey) => `posted:${date}`,
  score: (date: DateKey, username: string) => `score:${date}:${username}`,
  leaderboard: (date: DateKey) => `leaderboard:${date}`,
} as const;

// ─── Helpers ──────────────────────────────────────────────────────────────────

export async function getPuzzleTarget(
  redis: RedisClient,
  date: DateKey
): Promise<number | null> {
  const val = await redis.get(KEYS.puzzle(date));
  return val ? parseInt(val, 10) : null;
}

export async function setPuzzleTarget(
  redis: RedisClient,
  date: DateKey,
  target: number
): Promise<void> {
  await redis.set(KEYS.puzzle(date), String(target));
}

export async function hasPostedToday(
  redis: RedisClient,
  date: DateKey
): Promise<boolean> {
  const val = await redis.get(KEYS.posted(date));
  return val === '1';
}

export async function markPostedToday(
  redis: RedisClient,
  date: DateKey
): Promise<void> {
  await redis.set(KEYS.posted(date), '1');
}

export async function getScore(
  redis: RedisClient,
  date: DateKey,
  username: string
): Promise<ScoreEntry | null> {
  const val = await redis.get(KEYS.score(date, username));
  return val ? (JSON.parse(val) as ScoreEntry) : null;
}

export async function saveScore(
  redis: RedisClient,
  date: DateKey,
  entry: ScoreEntry
): Promise<void> {
  const key = KEYS.score(date, entry.username);
  await redis.set(key, JSON.stringify(entry));
  // sorted set: score = timeMs (lower is better)
  await redis.zAdd(KEYS.leaderboard(date), {
    score: entry.timeMs,
    member: entry.username,
  });
}

export async function getLeaderboard(
  redis: RedisClient,
  date: DateKey,
  limit = 10
): Promise<LeaderboardEntry[]> {
  // zRange with rev=false gives lowest timeMs first (fastest)
  const members = await redis.zRange(KEYS.leaderboard(date), 0, limit - 1, {
    by: 'rank',
  });

  const entries: LeaderboardEntry[] = [];
  for (let i = 0; i < members.length; i++) {
    const username = members[i].member;
    const score = await getScore(redis, date, username);
    if (score) {
      entries.push({
        rank: i + 1,
        username,
        timeMs: score.timeMs,
        operators: score.operators,
      });
    }
  }
  return entries;
}
