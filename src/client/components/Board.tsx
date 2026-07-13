import { useState, useEffect } from 'react';
import { validateExpression, countOperators } from '../game/validator.js';
import { parseExpression } from '../game/parser.js';
import NumPad from './NumPad.js';

type BoardProps = {
  target: number;
  date: string;
  expression: string;
  onExpressionChange: (expr: string) => void;
  onSolve: (expression: string, timeMs: number, operators: number) => void;
  startTime: number;
};

export default function Board({
  target,
  date,
  expression,
  onExpressionChange,
  onSolve,
  startTime,
}: BoardProps) {
  const [feedback, setFeedback] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);

  // Live parse for four-count and preview value
  const liveResult = expression ? parseExpression(expression) : null;
  const fourCount = liveResult?.fourCount ?? 0;
  const liveValue = liveResult?.value;

  const handleToken = (token: string) => {
    if (token === 'CLEAR') {
      onExpressionChange('');
      setFeedback(null);
      return;
    }
    if (token === 'BACK') {
      onExpressionChange(expression.slice(0, -1));
      setFeedback(null);
      return;
    }
    if (token === 'CHECK') {
      handleCheck();
      return;
    }
    onExpressionChange(expression + token);
  };

  const handleCheck = () => {
    const result = validateExpression(expression, target);

    if (!result.valid) {
      setFeedback(result.error);
      setShakeKey((k) => k + 1); // trigger shake animation
      return;
    }

    if (!result.solves) {
      setFeedback(`= ${result.value} — not ${target}`);
      setShakeKey((k) => k + 1);
      return;
    }

    // Solved!
    const timeMs = Date.now() - startTime;
    const operators = countOperators(expression);
    onSolve(expression, timeMs, operators);
  };

  const fourCountColor =
    fourCount === 4 ? 'text-green-400' : fourCount > 4 ? 'text-red-400' : 'text-gray-400';

  return (
    <div className="flex flex-col h-screen bg-[#0F1117] text-white select-none">
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-5 pb-2">
        <div className="text-xs text-gray-500 font-mono uppercase tracking-widest">
          Four Fours
        </div>
        <div className="text-xs text-gray-600 font-mono">{date}</div>
      </div>

      {/* Target number */}
      <div className="flex flex-col items-center py-6">
        <div className="text-xs text-gray-500 uppercase tracking-widest mb-1">Target</div>
        <div className="text-7xl font-bold font-mono text-[#F5A623] leading-none">
          {target}
        </div>
      </div>

      {/* Expression display */}
      <div className="mx-5 mb-3">
        <div
          key={shakeKey}
          className={`
            min-h-[56px] px-4 py-3 rounded-xl bg-[#1E2130] border
            font-mono text-xl tracking-wide
            flex items-center
            transition-all duration-150
            ${shakeKey > 0 ? 'border-red-500/60' : 'border-[#2A2F45]'}
          `}
          style={{ animation: shakeKey > 0 ? 'shake 0.3s ease' : undefined }}
        >
          <span className="flex-1 text-white">
            {expression || <span className="text-gray-600">Build your expression…</span>}
          </span>
          {liveValue !== null && liveValue !== undefined && (
            <span className="text-gray-500 text-base ml-3">= {liveValue}</span>
          )}
        </div>

        {/* Four count + feedback */}
        <div className="flex justify-between mt-2 px-1">
          <span className={`text-xs font-mono ${fourCountColor}`}>
            {fourCount} of 4 fours used
          </span>
          {feedback && (
            <span className="text-xs text-red-400 font-mono text-right max-w-[60%]">
              {feedback}
            </span>
          )}
        </div>
      </div>

      {/* NumPad */}
      <div className="flex-1 flex items-end pb-4 px-3">
        <NumPad onToken={handleToken} />
      </div>

      {/* Shake keyframe */}
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-6px); }
          75% { transform: translateX(6px); }
        }
      `}</style>
    </div>
  );
}
