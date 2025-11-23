
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Candy, Grid, Position, GameState } from './types';
import { GRID_SIZE, GAME_DURATION_SEC, MATCH_MIN } from './constants';
import { createBoard, isValidMove, swapCandies, findMatches, clearMatches, applyGravity } from './services/gameLogic';
import Block from './components/Block';
import GameUI from './components/GameUI';
import GameOverModal from './components/GameOverModal';
import { Volume2, VolumeX, Download } from 'lucide-react';
import { initAudio, playSoundEffect } from './services/audioService';

// Interface for the BeforeInstallPromptEvent
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

// Main App Component
const App: React.FC = () => {
  // State
  const [grid, setGrid] = useState<Grid>([]);
  const [gameState, setGameState] = useState<GameState>(GameState.Idle);
  const [selectedPos, setSelectedPos] = useState<Position | null>(null);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION_SEC);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [muted, setMuted] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  // Ref to track muted state inside closures (like processBoard recursion)
  const mutedRef = useRef(false);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  const playSound = (type: 'pop' | 'swap' | 'error' | 'gameover', comboMultiplier = 0) => {
    if (mutedRef.current) return;
    playSoundEffect(type, comboMultiplier);
  };

  // Initialization & Install Prompt Listener
  useEffect(() => {
    startNewGame();
    
    const handleInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener('beforeinstallprompt', handleInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleInstallPrompt);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
    }
  };

  // Play Game Over sound when state changes
  useEffect(() => {
    if (gameState === GameState.GameOver) {
      playSound('gameover');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameState]);

  const startNewGame = useCallback(() => {
    setGrid(createBoard());
    setScore(0);
    setTimeLeft(GAME_DURATION_SEC);
    setCombo(0);
    setMaxCombo(0);
    setGameState(GameState.Idle);
    setSelectedPos(null);
    initAudio(); // Ensure audio context is ready on restart
  }, []);

  // Timer Loop
  useEffect(() => {
    if (gameState === GameState.GameOver) return;

    const timerId = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerId);
          setGameState(GameState.GameOver);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerId);
  }, [gameState]);

  // Match Processing Loop
  const processBoard = useCallback(async (currentGrid: Grid, currentCombo: number) => {
    setGameState(GameState.Processing);
    
    // 1. Find matches
    const matches = findMatches(currentGrid);
    
    if (matches.size > 0) {
      // Visual delay for user to see matches
      await new Promise(r => setTimeout(r, 300));

      // 2. Clear matches
      const { grid: clearedGrid, clearedCount } = clearMatches(currentGrid, matches);
      setGrid(clearedGrid);
      
      // Play pop sound with pitch increasing based on combo
      playSound('pop', currentCombo + 1);
      
      // Calculate score
      const points = clearedCount * 10 * (currentCombo + 1);
      setScore(prev => prev + points);
      setCombo(currentCombo + 1);
      setMaxCombo(prev => Math.max(prev, currentCombo + 1));

      // Visual delay for clearing
      await new Promise(r => setTimeout(r, 200));

      // 3. Gravity & Refill
      const filledGrid = applyGravity(clearedGrid);
      setGrid(filledGrid);

      // Visual delay for falling
      await new Promise(r => setTimeout(r, 300));

      // 4. Recursion: Check again
      processBoard(filledGrid, currentCombo + 1);
    } else {
      // No more matches, return to Idle
      setGameState(GameState.Idle);
      if (currentCombo === 0) {
         // This was a reset of combo if we started a fresh move
         setCombo(0);
      } else {
         // Chain finished
         setCombo(0);
      }
    }
  }, []);


  const handleBlockClick = async (row: number, col: number) => {
    // Initialize audio context on first user interaction to unlock browser autoplay restrictions
    initAudio();

    if (gameState !== GameState.Idle) return;
    if (timeLeft <= 0) return;

    const clickedPos = { row, col };

    // 1. If nothing selected, select it
    if (!selectedPos) {
      setSelectedPos(clickedPos);
      playSound('swap');
      return;
    }

    // 2. If clicked same block, deselect
    if (selectedPos.row === row && selectedPos.col === col) {
      setSelectedPos(null);
      return;
    }

    // 3. If valid move (adjacent)
    if (isValidMove(selectedPos, clickedPos)) {
      // Optimistic Update: Swap immediately
      const swappedGrid = swapCandies(grid, selectedPos, clickedPos);
      setGrid(swappedGrid);
      setSelectedPos(null);
      setGameState(GameState.Processing); // Lock input
      playSound('swap');

      // Wait for visual swap
      await new Promise(r => setTimeout(r, 300));

      const matches = findMatches(swappedGrid);
      
      if (matches.size > 0) {
        // Valid Move: Start processing chain
        processBoard(swappedGrid, 0);
      } else {
        // Invalid Move: Swap back
        playSound('error');
        // Visual delay before swapping back
        await new Promise(r => setTimeout(r, 200));
        setGrid(grid); // Revert to original (from closure, or swap back swappedGrid)
        setGameState(GameState.Idle);
      }
    } else {
      // Invalid selection (too far), just select the new one
      setSelectedPos(clickedPos);
      playSound('swap');
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-gray-800 via-gray-900 to-black text-white font-sans flex flex-col items-center justify-center overflow-hidden relative">
      
      {/* Background Decor */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 left-10 w-64 h-64 bg-purple-600/10 rounded-full blur-[100px]"></div>
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-blue-600/10 rounded-full blur-[100px]"></div>
      </div>

      <div className="relative z-10 w-full max-w-md flex flex-col h-full max-h-screen py-4">
        
        {/* Top Bar with Branding */}
        <div className="flex justify-between items-center px-6 mb-2">
            <h1 className="text-2xl font-black italic tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-pink-500 to-violet-500">
                GEMINI POP
            </h1>
            <div className="flex gap-2">
              {deferredPrompt && (
                <button 
                  onClick={handleInstallClick}
                  className="flex items-center gap-1 px-3 py-1 bg-indigo-600 hover:bg-indigo-500 rounded-full text-xs font-bold animate-pulse"
                >
                  <Download size={14} /> Install
                </button>
              )}
              <button onClick={() => setMuted(!muted)} className="p-2 rounded-full bg-gray-800 text-gray-400 hover:text-white transition-colors border border-gray-700">
                  {muted ? <VolumeX size={20}/> : <Volume2 size={20}/>}
              </button>
            </div>
        </div>

        {/* HUD */}
        <GameUI 
          score={score} 
          timeLeft={timeLeft} 
          combo={combo}
          onRestart={startNewGame}
        />

        {/* Game Board Container */}
        <div className="flex-1 flex items-center justify-center px-4">
          <div 
            className="grid gap-1.5 p-3 bg-gray-800/50 backdrop-blur-sm rounded-2xl border border-gray-700 shadow-2xl relative"
            style={{
              gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
              width: '100%',
              aspectRatio: '1/1'
            }}
          >
            {grid.map((row, r) => (
              row.map((candy, c) => (
                <Block
                  key={`${r}-${c}`} // Using coordinate key for grid stability, internal content animates
                  candy={candy}
                  isSelected={selectedPos?.row === r && selectedPos?.col === c}
                  onClick={() => handleBlockClick(r, c)}
                />
              ))
            ))}
          </div>
        </div>

        {/* Footer info */}
        <div className="text-center pb-4 text-xs text-gray-500 font-medium">
          Swap adjacent blocks to match 3 or more!
        </div>

      </div>

      {/* Game Over Modal */}
      {gameState === GameState.GameOver && (
        <GameOverModal 
          score={score} 
          maxCombo={maxCombo}
          onRestart={startNewGame} 
        />
      )}
    </div>
  );
};

export default App;