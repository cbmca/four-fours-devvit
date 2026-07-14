import { useEffect, useReducer } from 'react';
import type { InitResponse, SolveResponse } from '../shared/api.js';
import type { GameState } from './types.js';
import Board from './components/Board.js';
import Result from './components/Result.js';

// ─── State machine ────────────────────────────────────────────────────────────

type Action =
  | { type: 'INIT_LOADED'; payload: InitResponse }
  | { type: 'SET_EXPRESSION'; expression: string }
  | { type: 'SOLVED_LOCALLY'; timeMs: number }
  | { type: 'SOLVE_RESULT'; payload: SolveResponse }
  | { type: 'ERROR'; message: string };

const initialState: GameState = {
  phase: 'loading',
  target: null,
  date: null,
  username: null,
  expression: '',
  startTime: null,
  solvedTimeMs: null,
  leaderboard: [],
  myRank: null,
  errorMessage: null,
};

function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'INIT_LOADED':
      return {
        ...state,
        phase: action.payload.alreadySolved ? 'solved' : 'playing',
        target: action.payload.target,
        date: action.payload.date,
        username: action.payload.username,
        leaderboard: action.payload.leaderboard,
        startTime: Date.now(),
        solvedTimeMs: action.payload.myScore?.timeMs ?? null,
        myRank: action.payload.myScore
          ? action.payload.leaderboard.findIndex(
              (e) => e.username === action.payload.username
            ) + 1
          : null,
      };

    case 'SET_EXPRESSION':
      return { ...state, expression: action.expression };

    case 'SOLVED_LOCALLY':
      return { ...state, phase: 'solved', solvedTimeMs: action.timeMs };

    case 'SOLVE_RESULT':
      if (!action.payload.success) {
        return { ...state, leaderboard: action.payload.leaderboard };
      }
      return {
        ...state,
        leaderboard: action.payload.leaderboard,
        myRank: action.payload.rank,
      };

    case 'ERROR':
      return { ...state, phase: 'error', errorMessage: action.message };

    default:
      return state;
  }
}

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/init');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data: InitResponse = await res.json();
        dispatch({ type: 'INIT_LOADED', payload: data });
      } catch (err) {
        dispatch({
          type: 'ERROR',
          message: err instanceof Error ? err.message : 'Failed to load puzzle',
        });
      }
    })();
  }, []);

  const handleSolve = async (expression: string, timeMs: number) => {
    dispatch({ type: 'SOLVED_LOCALLY', timeMs });
    try {
      const res = await fetch('/api/solve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ expression, timeMs }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: SolveResponse = await res.json();
      dispatch({ type: 'SOLVE_RESULT', payload: data });
    } catch (err) {
      dispatch({
        type: 'ERROR',
        message: err instanceof Error ? err.message : 'Failed to submit solve',
      });
    }
  };

  if (state.phase === 'loading') {
    return (
      <div className="flex items-center justify-center h-screen bg-[#0F1117]">
        <div className="text-[#F5A623] text-xl font-mono animate-pulse">Loading puzzle…</div>
      </div>
    );
  }

  if (state.phase === 'error') {
    return (
      <div className="flex items-center justify-center h-screen bg-[#0F1117]">
        <div className="text-red-400 text-center px-6">
          <p className="text-lg font-bold mb-2">Something went wrong</p>
          <p className="text-sm text-gray-400">{state.errorMessage}</p>
        </div>
      </div>
    );
  }

  if (state.phase === 'solved') {
    return (
      <Result
        target={state.target!}
        date={state.date!}
        username={state.username!}
        rank={state.myRank}
        leaderboard={state.leaderboard}
        timeMs={state.solvedTimeMs!}
      />
    );
  }

  return (
    <Board
      target={state.target!}
      date={state.date!}
      expression={state.expression}
      onExpressionChange={(expr) => dispatch({ type: 'SET_EXPRESSION', expression: expr })}
      onSolve={handleSolve}
      startTime={state.startTime!}
    />
  );
}
