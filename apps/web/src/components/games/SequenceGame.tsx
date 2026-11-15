'use client';

import React, { useState } from 'react';
import { GameAction } from '@together/shared';
import { Sparkles, Trash2, Shield, Info } from 'lucide-react';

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
  const myHand: string[] = isPlayer1 ? gameState.player1Hand : gameState.player2Hand;
  const mySequences = isPlayer1 ? gameState.player1Sequences : gameState.player2Sequences;
  const oppSequences = isPlayer1 ? gameState.player2Sequences : gameState.player1Sequences;

  const isTwoEyed = (card: string) => card === 'JD' || card === 'JC';
  const isOneEyed = (card: string) => card === 'JH' || card === 'JS';

  // Check if selected card is dead
  const isSelectedDead = (() => {
    if (!selectedCard || isTwoEyed(selectedCard) || isOneEyed(selectedCard)) return false;
    let matchingTotal = 0;
    let matchingOccupied = 0;
    for (let r = 0; r < 10; r++) {
      for (let c = 0; c < 10; c++) {
        if (gameState.board[r][c].card === selectedCard) {
          matchingTotal++;
          if (gameState.board[r][c].occupiedBy !== null) {
            matchingOccupied++;
          }
        }
      }
    }
    return matchingTotal > 0 && matchingOccupied === matchingTotal;
  })();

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

  const handleDiscardDeadCard = () => {
    if (!isMyTurn || !selectedCard || !isSelectedDead || disabled) return;
    onAction({
      actionId: `act_${Date.now()}`,
      sequenceNumber: gameState.moveCount + 1,
      playerId: currentUserId,
      actionType: 'DISCARD_DEAD_CARD',
      payload: { card: selectedCard },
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
          <span className="px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
            You: {mySequences}/2 Sequences
          </span>
          <span className="px-2.5 py-1 rounded-full bg-cozy-cream text-cozy-dark-muted border border-cozy-cream-dark">
            Partner: {oppSequences}/2
          </span>
        </div>
      </div>

      {/* Narrative status */}
      {gameState.lastActionMessage && (
        <div className="w-full p-2.5 rounded-2xl bg-cozy-cream/60 border border-cozy-cream-dark text-xs text-center font-medium text-cozy-dark flex items-center justify-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-cozy-rose" />
          <span>{gameState.lastActionMessage}</span>
        </div>
      )}

      {/* 10x10 Matrix */}
      <div className="w-full aspect-square max-w-md grid grid-cols-10 gap-1 p-2 bg-cozy-cream/80 rounded-2xl border border-cozy-cream-dark shadow-inner">
        {gameState.board.map((row: any[], r: number) =>
          row.map((cell: any, c: number) => {
            const isOccByMe = cell.occupiedBy === currentUserId;
            const isOccByOpp = cell.occupiedBy && cell.occupiedBy !== currentUserId && cell.occupiedBy !== 'FREE';
            const isFree = cell.occupiedBy === 'FREE' || cell.card === 'FREE';
            const isProtected = cell.partOfSequence;
            const isMatch = selectedCard && cell.card === selectedCard && cell.occupiedBy === null;

            return (
              <button
                key={`${r}-${c}`}
                data-row={r}
                data-col={c}
                data-card={cell.card}
                type="button"
                onClick={() => handleCellClick(r, c)}
                className={`flex flex-col items-center justify-center rounded-lg text-[9px] font-bold transition-all relative border ${
                  isFree
                    ? 'bg-amber-100/90 border-amber-300 text-amber-700'
                    : isOccByMe
                    ? isProtected
                      ? 'bg-rose-600 text-white border-amber-400 ring-2 ring-amber-300 shadow-xs'
                      : 'bg-rose-500 text-white border-rose-600 shadow-xs'
                    : isOccByOpp
                    ? isProtected
                      ? 'bg-cozy-lavender-dark text-white border-amber-400 ring-2 ring-amber-300 shadow-xs'
                      : 'bg-cozy-lavender-dark text-white border-cozy-lavender-dark shadow-xs'
                    : isMatch
                    ? 'bg-emerald-100 border-emerald-400 text-emerald-900 animate-pulse'
                    : 'bg-white border-gray-200 text-cozy-dark hover:bg-cozy-rose-light/40'
                }`}
                title={`${cell.card}${isProtected ? ' (Protected in Sequence)' : ''}`}
              >
                {cell.card === 'FREE' ? '★' : cell.card}
                {isProtected && <span className="absolute -top-1 -right-1 text-[8px]">🔒</span>}
              </button>
            );
          }),
        )}
      </div>

      {/* Hand Cards (7 cards) */}
      <div className="w-full flex flex-col items-center gap-2">
        <div className="w-full flex items-center justify-between text-xs">
          <span className="font-semibold text-cozy-dark">Your Hand ({myHand.length}/7 cards):</span>
          {isSelectedDead && (
            <button
              type="button"
              onClick={handleDiscardDeadCard}
              className="px-3 py-1 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold flex items-center gap-1 shadow-xs animate-bounce"
            >
              <Trash2 className="w-3.5 h-3.5" /> Discard Dead Card & Draw
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          {myHand.map((card: string, idx: number) => {
            const twoEye = isTwoEyed(card);
            const oneEye = isOneEyed(card);

            return (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedCard(card)}
                disabled={!isMyTurn}
                className={`px-3 py-2.5 rounded-xl text-xs font-bold transition-all border flex flex-col items-center gap-0.5 ${
                  selectedCard === card
                    ? 'bg-cozy-dark text-white border-cozy-dark scale-105 shadow-md ring-2 ring-cozy-rose'
                    : twoEye
                    ? 'bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100'
                    : oneEye
                    ? 'bg-rose-50 border-rose-300 text-rose-900 hover:bg-rose-100'
                    : 'bg-white border-cozy-rose/30 text-cozy-dark hover:bg-cozy-cream'
                } disabled:opacity-50`}
              >
                <span>{card}</span>
                {twoEye && <span className="text-[8px] font-semibold text-amber-700">★ Wild</span>}
                {oneEye && <span className="text-[8px] font-semibold text-rose-700">✕ Remove</span>}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
