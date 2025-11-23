export enum CandyColor {
  Red = 'RED',
  Orange = 'ORANGE',
  Yellow = 'YELLOW',
  Green = 'GREEN',
  Blue = 'BLUE',
  Purple = 'PURPLE'
}

export interface Candy {
  id: string;
  color: CandyColor;
  isMatched?: boolean;
  isNew?: boolean; // Used for entry animation
}

export type Grid = (Candy | null)[][];

export interface Position {
  row: number;
  col: number;
}

export enum GameState {
  Idle = 'IDLE',
  Selected = 'SELECTED',
  Processing = 'PROCESSING', // Animations occurring, inputs locked
  GameOver = 'GAME_OVER'
}

export interface AIRank {
  title: string;
  message: string;
}
