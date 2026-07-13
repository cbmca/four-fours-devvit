import type { LeaderboardEntry } from '../types.js';

type LeaderboardProps = {
  entries: LeaderboardEntry[];
  currentUsername: string;
};

function formatTime(ms: number): string {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  return `${m}:${(s % 60).toString().padStart(2, '0')}`;
}

export default function Leaderboard({ entries, currentUsername }: LeaderboardProps) {
  return (
    <div>
      <div className="text-xs text-gray-500 uppercase tracking-widest mb-3 font-mono">
        Today's Leaderboard
      </div>

      {entries.length === 0 ? (
        <div className="text-center py-8 text-gray-600 text-sm">
          Be the first to solve today!
        </div>
      ) : (
        <div className="flex flex-col gap-1">
          {entries.map((entry) => {
            const isMe = entry.username === currentUsername;
            return (
              <div
                key={entry.username}
                className={`
                  flex items-center justify-between px-4 py-3 rounded-xl
                  font-mono text-sm
                  ${isMe
                    ? 'bg-[#F5A623]/10 border border-[#F5A623]/30 text-[#F5A623]'
                    : 'bg-[#1E2130] border border-[#2A2F45] text-gray-300'
                  }
                `}
              >
                <span className="w-8 text-gray-500">#{entry.rank}</span>
                <span className="flex-1 truncate">
                  {isMe ? `${entry.username} (you)` : entry.username}
                </span>
                <span className="text-right ml-3">{formatTime(entry.timeMs)}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
