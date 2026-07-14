// Contract types shared between the client (fetch calls) and server (route handlers).

export type DateKey = string; // 'YYYY-MM-DD'

export type ScoreEntry = {
  username: string;
  solvedAt: string; // ISO timestamp
  timeMs: number;
  operators: number;
  attempts: number;
};

export type LeaderboardEntry = {
  rank: number;
  username: string;
  timeMs: number;
  operators: number;
};

// GET /api/init
export type InitResponse = {
  target: number;
  date: DateKey;
  username: string;
  leaderboard: LeaderboardEntry[];
  alreadySolved: boolean;
  myScore?: ScoreEntry;
};

// POST /api/solve
export type SolveRequest = {
  expression: string;
  timeMs: number;
};

export type SolveResponse =
  | { success: true; rank: number; leaderboard: LeaderboardEntry[] }
  | { success: false; error: string; leaderboard: LeaderboardEntry[] };
