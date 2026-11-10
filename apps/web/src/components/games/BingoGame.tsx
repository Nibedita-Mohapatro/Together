'use client';

import React from 'react';
import { GameAction } from '@together/shared';

interface BingoGameProps {
  gameState: any;
  currentUserId: string;
  onAction: (action: GameAction) => void;
  disabled?: boolean;
}

export default function BingoGame({ gameState, currentUserId, onAction, disabled }: BingoGameProps) {
  if (!gameState) return <div className="p-8 text-center text-cozy-dark-muted">Loading Bingo board...</div>;

  const isMyTurn = gameState.currentTurnPlayerId === currentUserId;
  const isPlayer1 = currentUserId === gameState.player1Id;
  const myGrid = isPlayer1 ? gameState.player1Grid : gameState.player2Grid;
  const myLines = isPlayer1 ? gameState.player1Lines : gameState.player2Lines;

  const handlePickNumber = (num: number) => {
    if (!isMyTurn || gameState.markedNumbers.includes(num) || disabled) return;
    onAction({
      actionId: `act_${Date.now()}`,
      sequenceNumber: gameState.moveCount + 1,
      playerId: currentUserId,
      actionType: 'PICK_NUMBER',
      payload: { number: num },
      timestamp: new Date().toISOString(),
    });
  };

  const letters = ['B', 'I', 'N', 'G', 'O'];

  return (
    <div className="flex flex-col items-center gap-6 max-w-md mx-auto p-4 sm:p-6 bg-white rounded-3xl border border-cozy-rose/25 shadow-cozy">
      {/* B-I-N-G-O Letters Progress */}
      <div className="flex items-center gap-3">
        {letters.map((letter, idx) => {
          const isAchieved = myLines > idx;
          return (
            <div
              key={letter}
              className={`w-11 h-11 rounded-2xl flex items-center justify-center font-display font-bold text-xl transition-all ${
                isAchieved
                  ? 'bg-gradient-to-tr from-cozy-rose to-cozy-lavender text-white shadow-md scale-105'
                  : 'bg-cozy-cream text-cozy-dark-muted border border-cozy-cream-dark'
              }`}
            >
              {letter}
            </div>
          );
        })}
      </div>

      <div className="text-xs font-semibold text-cozy-dark">
        {isMyTurn ? 'Your Turn: Select a number to mark for both of you!' : 'Waiting for Partner to Pick a Number...'}
      </div>

      {/* 5x5 Grid */}
      <div className="w-full aspect-square grid grid-cols-5 gap-2 p-3 bg-cozy-cream/60 rounded-2xl border border-cozy-rose/20 shadow-inner">
        {myGrid.map((row: number[], r: number) =>
          row.map((num: number, c: number) => {
            const isMarked = gameState.markedNumbers.includes(num);
            return (
              <button
                key={`${r}-${c}`}
                type="button"
                onClick={() => handlePickNumber(num)}
                disabled={!isMyTurn || isMarked}
                className={`rounded-xl font-display font-bold text-base flex items-center justify-center transition-all ${
                  isMarked
                    ? 'bg-rose-500 text-white shadow-xs scale-95'
                    : isMyTurn
                    ? 'bg-white border border-cozy-rose/30 text-cozy-dark hover:bg-cozy-rose-light/50 hover:scale-105'
                    : 'bg-white/80 border border-gray-200 text-cozy-dark'
                }`}
              >
                {isMarked ? '✓' : num}
              </button>
            );
          }),
        )}
      </div>

      <div className="w-full flex items-center justify-between text-xs text-cozy-dark-muted pt-2 border-t border-gray-100">
        <span>Lines completed: {myLines} / 5</span>
        <span>Marked numbers: {gameState.markedNumbers.length}</span>
      </div>
    </div>
  );
}
