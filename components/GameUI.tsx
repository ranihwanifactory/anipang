import React from 'react';
import { Timer, Trophy, RotateCcw, Flame } from 'lucide-react';

interface GameUIProps {
  score: number;
  timeLeft: number;
  combo: number;
  onRestart: () => void;
}

const GameUI: React.FC<GameUIProps> = ({ score, timeLeft, combo, onRestart }) => {
  const isLowTime = timeLeft <= 10;

  return (
    <div className="w-full max-w-md mx-auto px-4 mb-4 flex flex-col gap-4">
      {/* Header Stats */}
      <div className="flex justify-between items-center bg-gray-800/80 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-gray-700">
        
        {/* Score */}
        <div className="flex flex-col items-center min-w-[80px]">
          <div className="text-gray-400 text-xs uppercase font-bold tracking-wider flex items-center gap-1">
            <Trophy size={12} /> Score
          </div>
          <div className="text-2xl font-black text-white bg-clip-text text-transparent bg-gradient-to-r from-yellow-400 to-yellow-200">
            {score.toLocaleString()}
          </div>
        </div>

        {/* Timer */}
        <div className={`flex flex-col items-center justify-center w-16 h-16 rounded-full border-4 ${isLowTime ? 'border-red-500 animate-pulse bg-red-900/20' : 'border-blue-500 bg-blue-900/20'}`}>
          <div className={`text-xl font-bold ${isLowTime ? 'text-red-400' : 'text-blue-400'}`}>
            {timeLeft}
          </div>
        </div>

        {/* Combo */}
         <div className="flex flex-col items-center min-w-[80px]">
          <div className="text-gray-400 text-xs uppercase font-bold tracking-wider flex items-center gap-1">
             <Flame size={12} className={combo > 1 ? 'text-orange-500' : 'text-gray-600'} /> Combo
          </div>
          <div className={`text-2xl font-black ${combo > 1 ? 'text-orange-500 scale-110' : 'text-gray-600'} transition-all duration-300`}>
            x{combo}
          </div>
        </div>
      </div>

      {/* Control Bar */}
      <div className="flex justify-center">
        <button 
          onClick={onRestart}
          className="flex items-center gap-2 px-6 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-full text-sm font-bold shadow-lg transition-transform active:scale-95 border border-gray-600"
        >
          <RotateCcw size={16} /> Restart
        </button>
      </div>
    </div>
  );
};

export default GameUI;
