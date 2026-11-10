'use client';

import React, { useState } from 'react';
import { GameAction } from '@together/shared';

interface SequenceGameProps {
  gameState: any;
  currentUserId: string;
  onAction: (action: GameAction) => void;
  disabled?: boolean;
}

export default function SequenceGame({ gameState, currentUserId, onAction, disabled }: SequenceGameProps) {
  const [selectedCard, setSelectedCard] = useState<string | null>(null);

  if (!gameState) return <div className="p-8 text-center text-cozy-dark-muted">Loading Sequence board...</div>;

  const isMyTurn = gameState.currentTurnPlayerId === currentUserId;
  const isPlayer1 = currentUserId === gameState.player1Id;
  const myHand = isPlayer1 ? gameState.player1Hand : gameState.player2Hand;

  const handleCellClick = (r: number, c: number) => {
    if (!isMyTurn || !selectedCard || disabled) return;

    onAction({
      actionId: `act_${Date.now()}`,
      sequenceNumber: gameState.moveCount + 1,
      playerId: currentUserId,
      actionType: 'PLAY_CARD',
      payload: { row: r, col: c, card: selectedCard },
      timestamp: new Date().toISOString(),
    });
    setSelectedCard(null);
  };

  return (
    <div className="flex flex-col items-center gap-6 max-w-2xl mx-auto p-4 sm:p-6 bg-white rounded-3xl border border-cozy-rose/25 shadow-cozy">
      {/* Header */}
      <div className="w-full flex items-center justify-between pb-3 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <span className={`w-3 h-3 rounded-full ${isMyTurn ? 'bg-emerald-500 animate-pulse' : 'bg-gray-300'}`} />
          <span className="text-sm font-bold text-cozy-dark">
            {isMyTurn ? 'Your Turn (Pick card, then click cell)' : 'Partner\'s Turn'}
          </span>
        </div>
        <div className="flex items-center gap-3 text-xs font-semibold">
          <span className="text-rose-600">P1 Sequences: {gameState.player1Sequences}</span>
          <span className="text-cozy-lavender-dark">P2 Sequences: {gameState.player2Sequences}</span>
        </div>
      </div>

      {/* 10x10 Matrix */}
      <div className="w-full aspect-square max-w-md grid grid-cols-10 gap-1 p-2 bg-cozy-cream/80 rounded-2xl border border-cozy-cream-dark shadow-inner">
        {gameState.board.map((row: any[], r: number) =>
          row.map((cell: any, c: number) => {
            const isOccByP1 = cell.occupiedBy === gameState.player1Id;
            const isOccByP2 = cell.occupiedBy === gameState.player2Id;
            const isFree = cell.occupiedBy === 'FREE' || cell.card === 'FREE';

            return (
              <button
                key={`${r}-${c}`}
                type="button"
                onClick={() => handleCellClick(r, c)}
                className={`flex flex-col items-center justify-center rounded-lg text-[9px] font-bold transition-all relative border ${
                  isFree
                    ? 'bg-amber-100/90 border-amber-300 text-amber-700'
                    : isOccByP1
                    ? 'bg-rose-500 text-white border-rose-600 shadow-xs'
                    : isOccByP2
                    ? 'bg-cozy-lavender-dark text-white border-cozy-lavender-dark shadow-xs'
                    : 'bg-white border-gray-200 text-cozy-dark hover:bg-cozy-rose-light/40'
                }`}
                title={cell.card}
              >
                {cell.card === 'FREE' ? '★' : cell.card}
              </button>
            );
          }),
        )}
      </div>

      {/* Hand Cards */}
      <div className="w-full flex flex-col items-center gap-2">
        <span className="text-xs font-semibold text-cozy-dark-muted">Your Hand (Select a card to play):</span>
        <div className="flex flex-wrap items-center justify-center gap-2">
          {myHand.map((card: string, idx: number) => (
            <button
              key={idx}
              type="button"
              onClick={() => setSelectedCard(card)}
              disabled={!isMyTurn}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all border ${
                selectedCard === card
                  ? 'bg-cozy-dark text-white border-cozy-dark scale-105 shadow-md ring-2 ring-cozy-rose'
                  : 'bg-white border-cozy-rose/30 text-cozy-dark hover:bg-cozy-cream'
              } disabled:opacity-50`}
            >
              {card}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
