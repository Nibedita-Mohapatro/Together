'use client';

import React from 'react';
import { GameAction } from '@together/shared';
import { Volume2, Trophy, Info } from 'lucide-react';

interface TambolaGameProps {
  gameState: any;
  currentUserId: string;
  onAction: (action: GameAction) => void;
  disabled?: boolean;
}

export default function TambolaGame({ gameState, currentUserId, onAction, disabled }: TambolaGameProps) {
  if (!gameState) return <div className="p-8 text-center text-cozy-dark-muted">Loading Tambola Ticket...</div>;

  const isPlayer1 = currentUserId === gameState.player1Id;
  const myTicket = isPlayer1 ? gameState.player1Ticket : gameState.player2Ticket;

  // Calculate my marked count out of 15
  const myMarkedCount = myTicket.marked.flat().filter(Boolean).length;
  const hasAll15Marked = myMarkedCount === 15;

  const handleMarkNumber = (r: number, c: number) => {
    if (disabled) return;
    onAction({
      actionId: `act_${Date.now()}`,
      sequenceNumber: gameState.moveCount + 1,
      playerId: currentUserId,
      actionType: 'MARK_NUMBER',
      payload: { row: r, col: c },
      timestamp: new Date().toISOString(),
    });
  };

  const handleCallNext = () => {
    if (disabled) return;
    onAction({
      actionId: `act_${Date.now()}`,
      sequenceNumber: gameState.moveCount + 1,
      playerId: currentUserId,
      actionType: 'CALL_NEXT_NUMBER',
      payload: {},
      timestamp: new Date().toISOString(),
    });
  };

  const handleClaimFullHouse = () => {
    if (disabled) return;
    onAction({
      actionId: `act_${Date.now()}`,
      sequenceNumber: gameState.moveCount + 1,
      playerId: currentUserId,
      actionType: 'CLAIM',
      payload: { pattern: 'fullHouse' },
      timestamp: new Date().toISOString(),
    });
  };

  return (
    <div className="flex flex-col items-center gap-6 max-w-2xl mx-auto p-4 sm:p-6 bg-white rounded-3xl border border-cozy-rose/25 shadow-cozy">
      {/* Current Called Ball Banner */}
      <div className="w-full bg-gradient-to-r from-cozy-rose/15 via-cozy-cream to-cozy-lavender/15 p-4 rounded-2xl border border-cozy-rose/30 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-cozy-rose to-cozy-rose-dark text-white text-2xl font-display font-bold flex items-center justify-center shadow-md animate-pulse">
            {gameState.currentNumber || '--'}
          </div>
          <div>
            <span className="text-xs font-semibold text-cozy-dark uppercase tracking-wider block">Latest Call</span>
            <span className="text-xs text-cozy-dark-muted">Called: {gameState.calledNumbers.length} / 90 • Tap announced numbers to mark</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCallNext}
          className="px-4 py-2.5 rounded-xl bg-cozy-dark text-white font-semibold text-xs hover:bg-cozy-dark-muted transition-colors flex items-center gap-1.5 shadow-sm"
        >
          <Volume2 className="w-3.5 h-3.5" /> Call Number
        </button>
      </div>

      {/* Narrative Message */}
      {gameState.lastActionMessage && (
        <div className="w-full p-2.5 rounded-2xl bg-cozy-cream/60 border border-cozy-cream-dark text-xs text-center font-medium text-cozy-dark flex items-center justify-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-cozy-rose" />
          <span>{gameState.lastActionMessage}</span>
        </div>
      )}

      {/* 3x9 Ticket */}
      <div className="w-full flex flex-col gap-1.5 p-3 bg-amber-50/70 rounded-2xl border-2 border-amber-200">
        <div className="flex items-center justify-between pb-1">
          <span className="text-xs font-bold text-amber-900 uppercase tracking-wider">Your 1v1 Ticket (15 Numbers)</span>
          <span className="text-xs font-bold text-amber-800">
            Progress: {myMarkedCount} / 15 Marked
          </span>
        </div>

        {myTicket.numbers.map((row: (number | null)[], r: number) => (
          <div key={r} className="grid grid-cols-9 gap-1.5">
            {row.map((num, c) => {
              const isMarked = myTicket.marked[r][c];
              const isCalled = num !== null && gameState.calledNumbers.includes(num);

              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => num !== null && !isMarked && isCalled && handleMarkNumber(r, c)}
                  disabled={num === null || isMarked || !isCalled}
                  className={`h-11 rounded-xl font-display font-bold text-sm flex items-center justify-center transition-all ${
                    num === null
                      ? 'bg-amber-100/40 border border-transparent'
                      : isMarked
                      ? 'bg-rose-500 text-white shadow-xs scale-95'
                      : isCalled
                      ? 'bg-white border-2 border-cozy-rose text-cozy-rose-dark animate-pulse shadow-xs hover:scale-105'
                      : 'bg-white border border-amber-200 text-gray-400 opacity-60'
                  }`}
                >
                  {num !== null ? num : ''}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* Sole Win Condition: Claim Full House */}
      <div className="w-full flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={handleClaimFullHouse}
          disabled={!hasAll15Marked || gameState.status === 'completed' || disabled}
          className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cozy-rose to-cozy-lavender text-white font-display font-bold text-sm shadow-cozy hover:scale-101 active:scale-99 transition-all flex items-center justify-center gap-2 disabled:opacity-40"
        >
          <Trophy className="w-4 h-4" />
          <span>Claim Full House! (Sole Win Condition)</span>
        </button>
        <span className="text-[11px] text-cozy-dark-muted">
          First valid Full House claim wins! (Same-announced-number completion results in a Draw).
        </span>
      </div>
    </div>
  );
}
