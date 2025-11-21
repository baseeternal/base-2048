'use client';

import React, { useState, useEffect } from 'react';
import { useSwipeable } from 'react-swipeable';
import { Wallet, ConnectWallet } from '@coinbase/onchainkit/wallet';
import { Avatar, Name } from '@coinbase/onchainkit/identity';

// --- COLORS & SETTINGS ---
const GRID_SIZE = 4;
const COLORS: Record<number, string> = {
  0: 'bg-gray-800',
  2: 'bg-blue-200 text-black',
  4: 'bg-blue-300 text-black',
  8: 'bg-blue-500 text-white',
  16: 'bg-blue-600 text-white',
  32: 'bg-blue-700 text-white',
  64: 'bg-indigo-500 text-white',
  128: 'bg-indigo-600 text-white',
  256: 'bg-purple-500 text-white',
  512: 'bg-purple-600 text-white',
  1024: 'bg-pink-500 text-white',
  2048: 'bg-yellow-400 text-black shadow-[0_0_20px_rgba(250,204,21,0.6)]',
};

export default function Page() {
  const [board, setBoard] = useState<number[]>(Array(GRID_SIZE * GRID_SIZE).fill(0));
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  // Start game on load
  useEffect(() => { resetGame(); }, []);

  const resetGame = () => {
    const newBoard = Array(GRID_SIZE * GRID_SIZE).fill(0);
    addRandom(newBoard);
    addRandom(newBoard);
    setBoard(newBoard);
    setScore(0);
    setGameOver(false);
  };

  const addRandom = (grid: number[]) => {
    const empty = grid.map((v, i) => v === 0 ? i : -1).filter(i => i !== -1);
    if (empty.length === 0) return;
    grid[empty[Math.floor(Math.random() * empty.length)]] = Math.random() < 0.9 ? 2 : 4;
  };

  // --- GAME LOGIC ---
  const move = (dir: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT') => {
    if (gameOver) return;
    let newGrid = [...board];
    let moved = false;
    let addedScore = 0;

    const getIdx = (r: number, c: number) => r * GRID_SIZE + c;

    const processRow = (line: number[]) => {
      let f = line.filter(v => v !== 0);
      for (let i = 0; i < f.length - 1; i++) {
        if (f[i] === f[i + 1]) {
          f[i] *= 2;
          addedScore += f[i];
          f[i + 1] = 0;
        }
      }
      f = f.filter(v => v !== 0);
      while (f.length < GRID_SIZE) f.push(0);
      return f;
    };

    if (dir === 'LEFT' || dir === 'RIGHT') {
      for (let r = 0; r < GRID_SIZE; r++) {
        let row = [];
        for (let c = 0; c < GRID_SIZE; c++) row.push(newGrid[getIdx(r, c)]);
        if (dir === 'RIGHT') row.reverse();
        let newRow = processRow(row);
        if (dir === 'RIGHT') newRow.reverse();
        for (let c = 0; c < GRID_SIZE; c++) {
          if (newGrid[getIdx(r, c)] !== newRow[c]) moved = true;
          newGrid[getIdx(r, c)] = newRow[c];
        }
      }
    } else {
      for (let c = 0; c < GRID_SIZE; c++) {
        let col = [];
        for (let r = 0; r < GRID_SIZE; r++) col.push(newGrid[getIdx(r, c)]);
        if (dir === 'DOWN') col.reverse();
        let newCol = processRow(col);
        if (dir === 'DOWN') newCol.reverse();
        for (let r = 0; r < GRID_SIZE; r++) {
          if (newGrid[getIdx(r, c)] !== newCol[r]) moved = true;
          newGrid[getIdx(r, c)] = newCol[r];
        }
      }
    }

    if (moved) {
      addRandom(newGrid);
      setBoard(newGrid);
      setScore(score + addedScore);
    } else {
      // Check Game Over (simple check)
      if (!newGrid.includes(0)) setGameOver(true); 
    }
  };

  // --- CONTROLS ---
  const handlers = useSwipeable({
    onSwipedLeft: () => move('LEFT'),
    onSwipedRight: () => move('RIGHT'),
    onSwipedUp: () => move('UP'),
    onSwipedDown: () => move('DOWN'),
    preventScrollOnSwipe: true,
    trackMouse: true
  });

  useEffect(() => {
    const keyHandler = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp') move('UP');
      if (e.key === 'ArrowDown') move('DOWN');
      if (e.key === 'ArrowLeft') move('LEFT');
      if (e.key === 'ArrowRight') move('RIGHT');
    };
    window.addEventListener('keydown', keyHandler);
    return () => window.removeEventListener('keydown', keyHandler);
  });

  return (
    <div className="min-h-screen bg-[#111] text-white flex flex-col items-center font-sans p-4 touch-none" {...handlers}>
      
      {/* TOP BAR */}
      <div className="w-full max-w-md flex justify-between items-center mb-6">
        <div className="text-4xl font-extrabold text-blue-500">2048</div>
        <Wallet>
          <ConnectWallet className="bg-blue-600 px-4 py-2 rounded-full text-sm font-bold">
            <Avatar className="h-4 w-4" />
            <Name />
          </ConnectWallet>
        </Wallet>
      </div>

      {/* SCORE & RESET */}
      <div className="w-full max-w-md flex justify-between gap-4 mb-6">
        <div className="bg-gray-800 p-3 rounded-xl w-1/2 text-center">
          <div className="text-xs text-gray-400 uppercase tracking-wide">Score</div>
          <div className="text-2xl font-bold">{score}</div>
        </div>
        <button 
          onClick={resetGame}
          className="bg-white text-black p-3 rounded-xl w-1/2 font-bold hover:bg-gray-200 active:scale-95 transition-transform"
        >
          New Game
        </button>
      </div>

      {/* THE BOARD */}
      <div className="bg-gray-900 p-3 rounded-xl relative">
        <div className="grid grid-cols-4 gap-3">
          {board.map((val, i) => (
            <div 
              key={i} 
              className={`w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center rounded-lg text-2xl font-bold select-none transition-colors duration-200 ${COLORS[val] || COLORS[2048]}`}
            >
              {val !== 0 ? val : ''}
            </div>
          ))}
        </div>

        {/* GAME OVER SCREEN */}
        {gameOver && (
          <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center rounded-xl z-10">
            <h2 className="text-4xl font-bold mb-4 text-red-500">Game Over</h2>
            <button onClick={resetGame} className="bg-blue-600 text-white px-8 py-3 rounded-full font-bold text-lg">Try Again</button>
          </div>
        )}
      </div>
      
      <p className="mt-8 text-gray-600 text-xs">Built on Base</p>
    </div>
  );
}