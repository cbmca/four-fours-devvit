// Client-side types — keep in sync with src/server/types.ts

export type LeaderboardEntry = {
  rank: number;
  username: string;
  timeMs: number;
  operators: number;
};

export type ScoreEntry = {
  username: string;
  solvedAt: string;
  timeMs: number;
  operators: number;
  attempts: number;
};

// Webview → Server
export type ClientMessage =
  | { type: 'INIT' }
  | { type: 'SOLVE'; expression: string; timeMs: number; operators: number };

// Server → Webview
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
