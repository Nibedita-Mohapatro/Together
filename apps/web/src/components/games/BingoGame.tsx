'use client';

import React from 'react';
import { GameAction } from '@together/shared';
import { Sparkles, Info } from 'lucide-react';

interface BingoGameProps {
  gameState: any;
  currentUserId: string;
  onAction: (action: GameAction) => void;
  disabled?: boolean;
}

export default function BingoGame({ gameState, currentUserId, onAction, disabled }: BingoGameProps) {
  if (!gameState) return <div className="p-8 text-center text-cozy-dark-muted">Loading Bingo board...</div>;

  const isPlayer1 = currentUserId === gameState.player1Id;
  const myGrid: number[][] = isPlayer1 ? gameState.player1Grid : gameState.player2Grid;
  const myMarks: boolean[][] = (isPlayer1 ? gameState.player1Marks : gameState.player2Marks) || Array.from({ length: 5 }, () => Array(5).fill(false));
  const myCalls: number[] = (isPlayer1 ? gameState.player1Calls : gameState.player2Calls) || [];
  const myLines: number = isPlayer1 ? gameState.player1Lines : gameState.player2Lines;
  const oppLines: number = isPlayer1 ? gameState.player2Lines : gameState.player1Lines;

  const isMyTurnToCall = gameState.phase === 'CALLING' && gameState.currentTurnPlayerId === currentUserId;
  const isMyTurnToMark = gameState.phase === 'MARKING' && gameState.pendingCall?.targetPlayerId === currentUserId;
  const amICallerWaiting = gameState.phase === 'MARKING' && gameState.pendingCall?.callerId === currentUserId;

  const handleCellClick = (r: number, c: number, num: number) => {
    if (disabled) return;

    // Phase 1: Calling a number
    if (isMyTurnToCall) {
      if (myCalls.includes(num)) return; // Already called by me
      onAction({
        actionId: `act_${Date.now()}`,
        sequenceNumber: gameState.moveCount + 1,
        playerId: currentUserId,
        actionType: 'CALL_NUMBER',
        payload: { number: num },
        timestamp: new Date().toISOString(),
      });
      return;
    }

    // Phase 2: Marking an incoming called number
    if (isMyTurnToMark) {
      if (num !== gameState.pendingCall?.number) return; // Must click exact called number
      if (myMarks[r][c]) return; // Already marked
      onAction({
        actionId: `act_${Date.now()}`,
        sequenceNumber: gameState.moveCount + 1,
        playerId: currentUserId,
        actionType: 'MARK_NUMBER',
        payload: { row: r, col: c },
        timestamp: new Date().toISOString(),
      });
      return;
    }
  };

  const letters = ['B', 'I', 'N', 'G', 'O'];

  return (
    <div className="flex flex-col items-center gap-6 max-w-md mx-auto p-4 sm:p-6 bg-white rounded-3xl border border-cozy-rose/25 shadow-cozy">
      {/* B-I-N-G-O Letters Progress */}
      <div className="flex flex-col items-center gap-2">
        <div className="flex items-center gap-2.5">
          {letters.map((letter, idx) => {
            const isAchieved = myLines > idx;
            return (
              <div
                key={letter}
                className={`w-12 h-12 rounded-2xl flex items-center justify-center font-display font-bold text-2xl transition-all ${
                  isAchieved
                    ? 'bg-gradient-to-tr from-cozy-rose to-cozy-lavender text-white shadow-md scale-105 ring-2 ring-cozy-rose/40'
                    : 'bg-cozy-cream text-cozy-dark-muted border border-cozy-cream-dark'
                }`}
              >
                {letter}
              </div>
            );
          })}
        </div>
        <div className="flex items-center gap-4 text-[11px] font-semibold text-cozy-dark-muted">
          <span>You: {myLines}/5 Lines</span>
          <span>•</span>
          <span>Partner: {oppLines}/5 Lines</span>
        </div>
      </div>

      {/* Dynamic Turn & Phase Status Banner */}
      <div className="w-full">
        {isMyTurnToCall && (
          <div className="p-3 rounded-2xl bg-gradient-to-r from-cozy-rose/15 to-cozy-lavender/15 border border-cozy-rose/30 text-center space-y-1">
            <span className="text-xs font-bold text-cozy-dark block flex items-center justify-center gap-1.5">
              <Sparkles className="w-4 h-4 text-cozy-rose animate-spin" /> Your turn — Choose a number
            </span>
            <span className="text-[11px] text-cozy-dark-muted">
              Tap any uncalled number on your card to call it to your partner.
            </span>
          </div>
        )}

        {amICallerWaiting && (
          <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-center space-y-1">
            <span className="text-xs font-bold text-amber-900 block">
              You called: <span className="text-base text-rose-600 font-extrabold">{gameState.pendingCall.number}</span>
            </span>
            <span className="text-[11px] text-amber-700">
              Waiting for partner to mark it on their card...
            </span>
          </div>
        )}

        {isMyTurnToMark && (
          <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-300 text-center space-y-1 animate-pulse">
            <span className="text-xs font-bold text-emerald-900 block">
              Partner called: <span className="text-xl text-emerald-700 font-black">{gameState.pendingCall.number}</span>
            </span>
            <span className="text-[11px] text-emerald-700 font-semibold">
              Find and tap number {gameState.pendingCall.number} on your card below to mark it!
            </span>
          </div>
        )}

        {!isMyTurnToCall && !isMyTurnToMark && !amICallerWaiting && (
          <div className="p-3 rounded-2xl bg-gray-50 border border-gray-200 text-center text-xs text-cozy-dark-muted font-medium">
            Waiting for partner to choose a number to call...
          </div>
        )}
      </div>

      {/* 5x5 Grid */}
      <div className="w-full aspect-square grid grid-cols-5 gap-2 p-3 bg-cozy-cream/60 rounded-2xl border border-cozy-rose/20 shadow-inner">
        {myGrid.map((row: number[], r: number) =>
          row.map((num: number, c: number) => {
            const isMarked = myMarks[r]?.[c] === true;
            const hasBeenCalledByMe = myCalls.includes(num);
            const isTargetToMark = isMyTurnToMark && num === gameState.pendingCall?.number;
            const canCallThis = isMyTurnToCall && !hasBeenCalledByMe;

            return (
              <button
                key={`${r}-${c}`}
                type="button"
                data-num={num}
                data-row={r}
                data-col={c}
                onClick={() => handleCellClick(r, c, num)}
                disabled={(!canCallThis && !isTargetToMark) || disabled}
                className={`rounded-xl font-display font-bold text-base flex flex-col items-center justify-center transition-all relative ${
                  isMarked
                    ? 'bg-rose-500 text-white shadow-xs'
                    : isTargetToMark
                    ? 'bg-emerald-100 border-2 border-emerald-500 text-emerald-900 ring-4 ring-emerald-300 scale-105 shadow-md'
                    : canCallThis
                    ? 'bg-white border border-cozy-rose/30 text-cozy-dark hover:bg-cozy-rose-light/60 hover:scale-105 shadow-2xs'
                    : 'bg-white/80 border border-gray-200 text-gray-400'
                }`}
              >
                <span>{isMarked ? `✓ ${num}` : num}</span>
                {hasBeenCalledByMe && (
                  <span className="absolute bottom-1 text-[8px] font-normal text-cozy-dark-muted">called</span>
                )}
              </button>
            );
          }),
        )}
      </div>

      {/* Footer Notes */}
      <div className="w-full flex items-center justify-between text-xs text-cozy-dark-muted pt-2 border-t border-gray-100">
        <span>Rows & Columns only (No Diagonals)</span>
        <span>Calls: {myCalls.length}/25</span>
      </div>
    </div>
  );
}
