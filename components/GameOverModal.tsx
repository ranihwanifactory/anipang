import React, { useEffect, useState } from 'react';
import { RotateCcw, Share2, Sparkles, Loader2, Copy } from 'lucide-react';
import { generateGameRank } from '../services/geminiService';
import { AIRank } from '../types';

interface GameOverModalProps {
  score: number;
  maxCombo: number;
  onRestart: () => void;
}

const GameOverModal: React.FC<GameOverModalProps> = ({ score, maxCombo, onRestart }) => {
  const [aiRank, setAiRank] = useState<AIRank | null>(null);
  const [loading, setLoading] = useState(true);
  const [shareText, setShareText] = useState("Share Score");

  useEffect(() => {
    let mounted = true;
    
    const fetchRank = async () => {
      // Small artificial delay for dramatic effect if API is too fast
      await new Promise(r => setTimeout(r, 800));
      const rank = await generateGameRank(score, maxCombo);
      if (mounted) {
        setAiRank(rank);
        setLoading(false);
      }
    };

    fetchRank();

    return () => { mounted = false; };
  }, [score, maxCombo]);

  const handleShare = async () => {
    const title = "Gemini Pop: Cosmic Match";
    const text = `I just scored ${score.toLocaleString()} points with a x${maxCombo} max combo in Gemini Pop! My Rank: ${aiRank?.title || 'Cosmic Rookie'}. Can you beat me?`;
    const url = window.location.href;

    if (navigator.share) {
      try {
        await navigator.share({
          title,
          text,
          url,
        });
        setShareText("Shared!");
      } catch (err) {
        console.log('Error sharing:', err);
      }
    } else {
      // Fallback to clipboard
      try {
        await navigator.clipboard.writeText(`${text} ${url}`);
        setShareText("Copied!");
      } catch (err) {
        setShareText("Failed");
      }
    }
    
    setTimeout(() => setShareText("Share Score"), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-gray-800 w-full max-w-sm rounded-3xl p-6 border-2 border-gray-700 shadow-2xl relative overflow-hidden">
        {/* Background ambient glow */}
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-purple-500/20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-blue-500/20 rounded-full blur-3xl"></div>

        <div className="relative z-10 text-center space-y-6">
          
          <div className="space-y-2">
            <h2 className="text-3xl font-black text-white uppercase tracking-tighter transform -rotate-2">
              Time's Up!
            </h2>
            <div className="text-gray-400 text-sm font-medium">Final Score</div>
            <div className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-br from-yellow-300 via-orange-400 to-red-500 drop-shadow-lg">
              {score.toLocaleString()}
            </div>
            <div className="text-sm text-gray-500">Max Combo: x{maxCombo}</div>
          </div>

          <div className="bg-gray-900/50 rounded-2xl p-4 border border-gray-700/50 min-h-[120px] flex flex-col justify-center items-center">
            {loading ? (
              <div className="flex flex-col items-center gap-2 text-gray-400">
                 <Loader2 className="animate-spin text-indigo-400" size={24} />
                 <span className="text-xs">Consulting the Cosmic AI...</span>
              </div>
            ) : (
              <div className="space-y-2 animate-pop">
                <div className="flex items-center justify-center gap-2 text-indigo-300 text-xs uppercase font-bold tracking-widest">
                  <Sparkles size={12} /> AI Rank Assigned
                </div>
                <h3 className="text-xl font-bold text-white leading-tight">
                  "{aiRank?.title}"
                </h3>
                <p className="text-sm text-gray-400 italic">
                  "{aiRank?.message}"
                </p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <button 
              onClick={onRestart}
              className="flex items-center justify-center gap-2 w-full py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white rounded-xl font-bold shadow-lg shadow-indigo-500/30 transition-transform active:scale-95"
            >
              <RotateCcw size={20} /> Play Again
            </button>
            
            <button 
              onClick={handleShare}
              disabled={loading}
              className="flex items-center justify-center gap-2 w-full py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-xl font-bold text-sm transition-colors active:scale-95 disabled:opacity-50"
            >
              {shareText === 'Copied!' ? <Copy size={16} /> : <Share2 size={16} />} 
              {shareText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GameOverModal;