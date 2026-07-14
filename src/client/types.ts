import type { LeaderboardEntry } from '../shared/api.js';

export type { LeaderboardEntry } from '../shared/api.js';

// Internal game state
export type GamePhase = 'loading' | 'playing' | 'solved' | 'error';

export type GameState = {
  phase: GamePhase;
  target: number | null;
  date: string | null;
  username: string | null;
  expression: string;
  startTime: number | null;
  solvedTimeMs: number | null;
  leaderboard: LeaderboardEntry[];
  myRank: number | null;
  errorMessage: string | null;
};
