'use client';

import React, { useState } from 'react';
import { GameAction } from '@together/shared';
import { GridCoord } from '@/types';
import { Sparkles, Check, RotateCcw } from 'lucide-react';

interface WordConnectingGameProps {
  gameState: any;
  currentUserId: string;
  onAction: (action: GameAction) => void;
  disabled?: boolean;
}

export default function WordConnectingGame({ gameState, currentUserId, onAction, disabled }: WordConnectingGameProps) {
  const [selectedPath, setSelectedPath] = useState<GridCoord[]>([]);

  if (!gameState) return <div className="p-8 text-center text-cozy-dark-muted">Loading Word Grid...</div>;

  const isPlayer1 = currentUserId === gameState.player1Id;
  const myWords = isPlayer1 ? gameState.foundWords.player1 : gameState.foundWords.player2;
  const myScore = isPlayer1 ? gameState.scores.player1 : gameState.scores.player2;

  const currentConstructedWord = selectedPath
    .map((p) => gameState.grid[p.row][p.col])
    .join('');

  const handleTileClick = (r: number, c: number) => {
    if (disabled) return;

    const alreadyIdx = selectedPath.findIndex((p) => p.row === r && p.col === c);
    if (alreadyIdx !== -1) {
      // Deselect back to this tile
      setSelectedPath(selectedPath.slice(0, alreadyIdx));
      return;
    }

    if (selectedPath.length > 0) {
      const last = selectedPath[selectedPath.length - 1];
      if (Math.abs(last.row - r) > 1 || Math.abs(last.col - c) > 1) {
        // Not adjacent
        return;
      }
    }

    setSelectedPath([...selectedPath, { row: r, col: c }]);
  };

  const handleSubmitWord = () => {
    if (selectedPath.length < 3 || disabled) return;

    onAction({
      actionId: `act_${Date.now()}`,
      sequenceNumber: gameState.moveCount + 1,
      playerId: currentUserId,
      actionType: 'SUBMIT_WORD',
      payload: { word: currentConstructedWord, path: selectedPath },
      timestamp: new Date().toISOString(),
    });
    setSelectedPath([]);
  };

  return (
    <div className="flex flex-col items-center gap-6 max-w-md mx-auto p-4 sm:p-6 bg-white rounded-3xl border border-cozy-rose/25 shadow-cozy">
      {/* Header */}
      <div className="w-full flex items-center justify-between pb-3 border-b border-gray-100">
        <span className="text-sm font-bold text-cozy-dark flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-cozy-rose" /> Connect Letters
        </span>
        <span className="text-xs font-bold text-cozy-rose-dark px-3 py-1 rounded-full bg-cozy-rose/15">
          Score: {myScore} pts
        </span>
      </div>

      {/* Word In Progress Display */}
      <div className="w-full min-h-[48px] bg-cozy-cream/80 border border-cozy-cream-dark rounded-2xl flex items-center justify-between px-4">
        <span className="font-display font-bold text-xl tracking-widest text-cozy-dark">
          {currentConstructedWord || <span className="text-xs font-normal text-cozy-dark-muted tracking-normal">Tap adjacent letters to spell...</span>}
        </span>
        {selectedPath.length > 0 && (
          <button
            type="button"
            onClick={() => setSelectedPath([])}
            className="text-xs text-cozy-dark-muted hover:text-cozy-rose flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Clear
          </button>
        )}
      </div>

      {/* 4x4 Grid */}
      <div className="w-full aspect-square grid grid-cols-4 gap-2.5 p-3 bg-cozy-cream/40 rounded-2xl border border-cozy-rose/20">
        {gameState.grid.map((row: string[], r: number) =>
          row.map((letter: string, c: number) => {
            const isSelected = selectedPath.some((p) => p.row === r && p.col === c);
            return (
              <button
                key={`${r}-${c}`}
                type="button"
                onClick={() => handleTileClick(r, c)}
                className={`rounded-2xl font-display font-bold text-2xl flex items-center justify-center transition-all ${
                  isSelected
                    ? 'bg-rose-500 text-white shadow-md scale-105'
                    : 'bg-white border border-cozy-rose/30 text-cozy-dark hover:bg-cozy-rose-light/50 hover:scale-102 shadow-xs'
                }`}
              >
                {letter}
              </button>
            );
          }),
        )}
      </div>

      {/* Submit Button */}
      <button
        type="button"
        onClick={handleSubmitWord}
        disabled={selectedPath.length < 3 || disabled}
        className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cozy-rose to-cozy-lavender text-white font-semibold text-sm shadow-cozy hover:scale-101 active:scale-99 transition-all disabled:opacity-40 flex items-center justify-center gap-2"
      >
        <Check className="w-4 h-4" /> Submit Word ({currentConstructedWord})
      </button>

      {/* Words Found List */}
      <div className="w-full flex flex-col gap-2">
        <span className="text-[11px] font-semibold text-cozy-dark-muted uppercase tracking-wider">
          Words Found ({myWords.length}):
        </span>
        <div className="flex flex-wrap gap-2 max-h-24 overflow-y-auto">
          {myWords.map((w: string, i: number) => (
            <span key={i} className="px-2.5 py-1 rounded-xl bg-cozy-cream text-xs font-semibold text-cozy-dark">
              {w}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
