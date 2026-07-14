import { useEffect, useReducer } from 'react';
import type { GameState, ServerMessage, ClientMessage } from './types.js';
import Board from './components/Board.js';
import Result from './components/Result.js';

// ─── State machine ────────────────────────────────────────────────────────────

type Action =
  | { type: 'SERVER_INIT'; payload: Extract<ServerMessage, { type: 'INIT_RESPONSE' }> }
  | { type: 'SERVER_SOLVE'; payload: Extract<ServerMessage, { type: 'SOLVE_RESPONSE' }> }
  | { type: 'SET_EXPRESSION'; expression: string }
  | { type: 'SOLVED_LOCALLY'; expression: string; timeMs: number; operators: number }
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
    case 'SERVER_INIT':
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

    case 'SERVER_SOLVE':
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

// ─── Devvit message bridge ────────────────────────────────────────────────────

function sendToDevvit(message: ClientMessage): void {
  window.parent.postMessage({ type: 'devvit-message', data: { message } }, '*');
}

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    // Listen for messages from Devvit server
    const handler = (event: MessageEvent) => {
      const msg = event.data?.data?.message as ServerMessage | undefined;
      if (!msg) return;

      if (msg.type === 'INIT_RESPONSE') {
        dispatch({ type: 'SERVER_INIT', payload: msg });
      }
      if (msg.type === 'SOLVE_RESPONSE') {
        dispatch({ type: 'SERVER_SOLVE', payload: msg });
      }
    };

    window.addEventListener('message', handler);

    // Request initial data from server
    sendToDevvit({ type: 'INIT' });

    return () => window.removeEventListener('message', handler);
  }, []);

  const handleSolve = (expression: string, timeMs: number, operators: number) => {
    dispatch({ type: 'SOLVED_LOCALLY', expression, timeMs, operators });
    sendToDevvit({ type: 'SOLVE', expression, timeMs, operators });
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
