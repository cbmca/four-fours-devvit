import './index.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { requestExpandedMode } from '@devvit/web/client';

function Splash() {
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-[#0F1117] text-white gap-4 px-6">
      <div className="text-xs text-gray-500 font-mono uppercase tracking-widest">
        Daily Math Puzzle
      </div>
      <div className="text-4xl font-bold font-mono">
        Four <span className="text-[#F5A623]">Fours</span>
      </div>
      <div className="text-sm text-gray-400 text-center max-w-xs">
        Build today's target using exactly four 4s
      </div>
      <button
        onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}
        className="mt-4 h-[52px] px-8 rounded-xl font-bold text-base bg-[#F5A623] text-[#0F1117] hover:bg-[#f0a020] transition-colors"
      >
        Tap to Play
      </button>
    </div>
  );
}

const root = document.getElementById('root');
if (!root) throw new Error('No #root element found');

createRoot(root).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
