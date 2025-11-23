import { CandyColor } from './types';

export const GRID_SIZE = 7; // 7x7 fits mobile well
export const MATCH_MIN = 3;
export const GAME_DURATION_SEC = 60;

export const CANDY_COLORS: CandyColor[] = [
  CandyColor.Red,
  CandyColor.Orange,
  CandyColor.Yellow,
  CandyColor.Green,
  CandyColor.Blue,
  CandyColor.Purple
];

export const CANDY_STYLES: Record<CandyColor, string> = {
  [CandyColor.Red]: 'bg-gradient-to-br from-red-400 to-red-600 shadow-red-500/50 ring-red-300',
  [CandyColor.Orange]: 'bg-gradient-to-br from-orange-300 to-orange-500 shadow-orange-500/50 ring-orange-200',
  [CandyColor.Yellow]: 'bg-gradient-to-br from-yellow-300 to-yellow-500 shadow-yellow-500/50 ring-yellow-200',
  [CandyColor.Green]: 'bg-gradient-to-br from-green-400 to-green-600 shadow-green-500/50 ring-green-300',
  [CandyColor.Blue]: 'bg-gradient-to-br from-blue-400 to-blue-600 shadow-blue-500/50 ring-blue-300',
  [CandyColor.Purple]: 'bg-gradient-to-br from-purple-400 to-purple-600 shadow-purple-500/50 ring-purple-300',
};

// SVG shapes for accessibility and aesthetics
export const CANDY_ICONS: Record<CandyColor, string> = {
  [CandyColor.Red]: '❤️',
  [CandyColor.Orange]: '🍊',
  [CandyColor.Yellow]: '⭐',
  [CandyColor.Green]: '🍀',
  [CandyColor.Blue]: '💧',
  [CandyColor.Purple]: '🍇',
};
