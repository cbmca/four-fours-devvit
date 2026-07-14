// Shared server-side types
// Keep message types in sync with src/client/types.ts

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

// Webview → Server messages
export type ClientMessage =
  | { type: 'INIT' }
  | { type: 'SOLVE'; expression: string; timeMs: number; operators: number };

// Server → Webview messages
export type ServerMessage =
  | {
      type: 'INIT_RESPONSE';
      target: number;
      date: string;
      username: string;
      leaderboard: LeaderboardEntry[];
      alreadySolved: boolean;
      myScore?: ScoreEntry;
    }
  | {
      type: 'SOLVE_RESPONSE';
      success: boolean;
      rank: number;
      leaderboard: LeaderboardEntry[];
      error?: string;
    };
