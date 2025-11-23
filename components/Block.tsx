import React from 'react';
import { Candy, CandyColor } from '../types';
import { CANDY_STYLES, CANDY_ICONS } from '../constants';
import { Sparkles } from 'lucide-react';

interface BlockProps {
  candy: Candy | null;
  isSelected: boolean;
  onClick: () => void;
  style?: React.CSSProperties;
}

const Block: React.FC<BlockProps> = ({ candy, isSelected, onClick, style }) => {
  if (!candy) return <div className="w-full h-full" />;

  const colorStyle = CANDY_STYLES[candy.color];
  const icon = CANDY_ICONS[candy.color];

  return (
    <div
      onClick={onClick}
      style={style}
      className={`
        relative w-full h-full rounded-xl cursor-pointer
        flex items-center justify-center text-2xl select-none
        transition-transform duration-200
        ${colorStyle}
        ${isSelected ? 'ring-4 ring-white scale-110 z-10 brightness-110' : 'scale-95 hover:scale-100 ring-1 ring-white/20'}
        ${candy.isNew ? 'animate-fall' : ''}
      `}
    >
      <span className="drop-shadow-md filter">{icon}</span>
      <div className="absolute inset-0 rounded-xl bg-gradient-to-t from-black/10 to-transparent pointer-events-none"></div>
      <div className="absolute top-1 left-1 w-2 h-2 rounded-full bg-white/40 pointer-events-none"></div>
      
      {/* Glossy effect */}
      <div className="absolute top-0 right-0 p-1 opacity-50">
       <Sparkles size={10} className="text-white" />
      </div>
    </div>
  );
};

export default React.memo(Block);
