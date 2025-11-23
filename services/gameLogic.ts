import { CANDY_COLORS, GRID_SIZE, MATCH_MIN } from '../constants';
import { Candy, Grid, CandyColor, Position } from '../types';

// Helper to generate a random ID
const uid = () => Math.random().toString(36).substr(2, 9);

// Helper to get random color
const randomColor = (): CandyColor => CANDY_COLORS[Math.floor(Math.random() * CANDY_COLORS.length)];

// Initialize a board without pre-existing matches
export const createBoard = (): Grid => {
  const grid: Grid = [];
  for (let r = 0; r < GRID_SIZE; r++) {
    const row: (Candy | null)[] = [];
    for (let c = 0; c < GRID_SIZE; c++) {
      let color = randomColor();
      // Simple check to prevent immediate match-3 on generation
      while (
        (c >= 2 && row[c - 1]?.color === color && row[c - 2]?.color === color) ||
        (r >= 2 && grid[r - 1][c]?.color === color && grid[r - 2][c]?.color === color)
      ) {
        color = randomColor();
      }
      row.push({ id: uid(), color, isNew: true });
    }
    grid.push(row);
  }
  return grid;
};

// Check if a move is valid (adjacent)
export const isValidMove = (pos1: Position, pos2: Position): boolean => {
  const dr = Math.abs(pos1.row - pos2.row);
  const dc = Math.abs(pos1.col - pos2.col);
  return (dr === 1 && dc === 0) || (dr === 0 && dc === 1);
};

// Swap two candies in the grid (returns new grid copy)
export const swapCandies = (grid: Grid, pos1: Position, pos2: Position): Grid => {
  const newGrid = grid.map(row => [...row]);
  const temp = newGrid[pos1.row][pos1.col];
  newGrid[pos1.row][pos1.col] = newGrid[pos2.row][pos2.col];
  newGrid[pos2.row][pos2.col] = temp;
  return newGrid;
};

// Find matches
export const findMatches = (grid: Grid): Set<string> => {
  const matchedIds = new Set<string>();

  // Horizontal
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE - 2; c++) {
      const candy1 = grid[r][c];
      const candy2 = grid[r][c + 1];
      const candy3 = grid[r][c + 2];

      if (candy1 && candy2 && candy3 && candy1.color === candy2.color && candy1.color === candy3.color) {
        matchedIds.add(`${r},${c}`);
        matchedIds.add(`${r},${c + 1}`);
        matchedIds.add(`${r},${c + 2}`);
        // Check further
        let k = 3;
        while (c + k < GRID_SIZE && grid[r][c + k]?.color === candy1.color) {
          matchedIds.add(`${r},${c + k}`);
          k++;
        }
      }
    }
  }

  // Vertical
  for (let c = 0; c < GRID_SIZE; c++) {
    for (let r = 0; r < GRID_SIZE - 2; r++) {
      const candy1 = grid[r][c];
      const candy2 = grid[r + 1][c];
      const candy3 = grid[r + 2][c];

      if (candy1 && candy2 && candy3 && candy1.color === candy2.color && candy1.color === candy3.color) {
        matchedIds.add(`${r},${c}`);
        matchedIds.add(`${r + 1},${c}`);
        matchedIds.add(`${r + 2},${c}`);
        let k = 3;
        while (r + k < GRID_SIZE && grid[r + k][c]?.color === candy1.color) {
          matchedIds.add(`${r + k},${c}`);
          k++;
        }
      }
    }
  }

  return matchedIds;
};

// Process matches: Remove candies and return cleared grid + score info
export const clearMatches = (grid: Grid, matches: Set<string>): { grid: Grid, clearedCount: number } => {
  const newGrid = grid.map(row => [...row]);
  let count = 0;
  matches.forEach(key => {
    const [r, c] = key.split(',').map(Number);
    if (newGrid[r][c] !== null) {
      newGrid[r][c] = null; // Remove
      count++;
    }
  });
  return { grid: newGrid, clearedCount: count };
};

// Apply gravity: Drop candies down and fill top
export const applyGravity = (grid: Grid): Grid => {
  const newGrid: Grid = Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(null));

  for (let c = 0; c < GRID_SIZE; c++) {
    let writeRow = GRID_SIZE - 1;
    // Bottom up, keep existing
    for (let r = GRID_SIZE - 1; r >= 0; r--) {
      if (grid[r][c] !== null) {
        newGrid[writeRow][c] = { ...grid[r][c]!, isNew: false };
        writeRow--;
      }
    }
    // Fill remaining top with new
    while (writeRow >= 0) {
      newGrid[writeRow][c] = { id: uid(), color: randomColor(), isNew: true };
      writeRow--;
    }
  }
  return newGrid;
};
