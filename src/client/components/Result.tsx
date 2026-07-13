import { useState } from 'react';
import type { LeaderboardEntry } from '../types.js';
import Leaderboard from './Leaderboard.js';

type ResultProps = {
  target: number;
  date: string;
  username: string;
  rank: number | null;
  leaderboard: LeaderboardEntry[];
  startTime: number;
};

function formatTime(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function Result({
  target,
  date,
  username,
  rank,
  leaderboard,
  startTime,
}: ResultProps) {
  const [copied, setCopied] = useState(false);
  const elapsed = Date.now() - startTime;
  const timeStr = formatTime(elapsed);

  const shareText = [
    `Four Fours — ${date}`,
    `Target: ${target} ✓`,
    `Solved in ${timeStr}`,
    rank ? `Rank: #${rank} today` : '',
    `Play on Reddit: r/fourfours`,
  ]
    .filter(Boolean)
    .join('\n');

  const handleCopy = async () => {
    await navigator.clipboard.writeText(shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col h-screen bg-[#0F1117] text-white overflow-y-auto">
      {/* Header */}
      <div className="px-5 pt-5 pb-2 flex justify-between items-center">
        <div className="text-xs text-gray-500 font-mono uppercase tracking-widest">
          Four Fours
        </div>
        <div className="text-xs text-gray-600 font-mono">{date}</div>
      </div>

      {/* Solved banner */}
      <div className="flex flex-col items-center py-8 px-6">
        <div className="text-4xl mb-3">🎉</div>
        <div className="text-2xl font-bold text-[#F5A623] mb-1">Solved!</div>
        <div className="text-gray-400 text-sm font-mono">
          Target <span className="text-white font-bold">{target}</span> · {timeStr}
          {rank && (
            <span className="ml-2 text-[#F5A623]">· #{rank} today</span>
          )}
        </div>
      </div>

      {/* Share card */}
      <div className="mx-5 mb-5">
        <div className="bg-[#1E2130] border border-[#2A2F45] rounded-xl p-4">
          <pre className="text-sm font-mono text-gray-300 whitespace-pre-wrap leading-relaxed">
            {shareText}
          </pre>
        </div>
        <button
          onClick={handleCopy}
          className="mt-3 w-full h-[52px] rounded-xl font-bold text-base transition-colors
            bg-[#F5A623] hover:bg-[#f0a020] text-[#0F1117]"
        >
          {copied ? 'Copied! ✓' : 'Copy Result'}
        </button>
      </div>

      {/* Leaderboard */}
      <div className="mx-5 mb-6">
        <Leaderboard entries={leaderboard} currentUsername={username} />
      </div>
    </div>
  );
}
