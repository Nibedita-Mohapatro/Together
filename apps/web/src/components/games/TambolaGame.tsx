'use client';

import React from 'react';
import { GameAction } from '@together/shared';
import { Volume2, Award, CheckCircle2 } from 'lucide-react';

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

  const handleClaim = (pattern: string) => {
    if (disabled) return;
    onAction({
      actionId: `act_${Date.now()}`,
      sequenceNumber: gameState.moveCount + 1,
      playerId: currentUserId,
      actionType: 'CLAIM',
      payload: { pattern },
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
            <span className="text-xs text-cozy-dark-muted">Called numbers: {gameState.calledNumbers.length} / 90</span>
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

      {/* 3x9 Ticket */}
      <div className="w-full flex flex-col gap-1.5 p-3 bg-amber-50/70 rounded-2xl border-2 border-amber-200">
        <span className="text-xs font-bold text-amber-900 uppercase tracking-wider pb-1">Your 1v1 Ticket</span>
        {myTicket.numbers.map((row: (number | null)[], r: number) => (
          <div key={r} className="grid grid-cols-9 gap-1.5">
            {row.map((num, c) => {
              const isMarked = myTicket.marked[r][c];
              const isCalled = num !== null && gameState.calledNumbers.includes(num);

              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => num !== null && handleMarkNumber(r, c)}
                  disabled={num === null}
                  className={`h-11 rounded-xl font-display font-bold text-sm flex items-center justify-center transition-all ${
                    num === null
                      ? 'bg-amber-100/40 border border-transparent'
                      : isMarked
                      ? 'bg-rose-500 text-white shadow-xs scale-95'
                      : isCalled
                      ? 'bg-white border-2 border-cozy-rose text-cozy-rose-dark animate-pulse shadow-xs'
                      : 'bg-white border border-amber-200 text-cozy-dark hover:bg-amber-100'
                  }`}
                >
                  {num !== null ? num : ''}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* Claim Buttons */}
      <div className="w-full flex flex-col gap-2">
        <span className="text-xs font-semibold text-cozy-dark-muted">Claim Winning Patterns:</span>
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'earlyFive', label: 'Early 5 (20 pts)' },
            { id: 'topLine', label: 'Top Line (25 pts)' },
            { id: 'middleLine', label: 'Middle Line (25 pts)' },
            { id: 'bottomLine', label: 'Bottom Line (25 pts)' },
            { id: 'fullHouse', label: 'Full House (50 pts)' },
          ].map((item) => {
            const alreadyClaimed = Boolean((gameState.claims as any)[item.id]);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleClaim(item.id)}
                disabled={alreadyClaimed}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all ${
                  alreadyClaimed
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 cursor-not-allowed'
                    : 'bg-white text-cozy-dark border-cozy-rose/30 hover:bg-cozy-rose-light/40 shadow-xs'
                }`}
              >
                {alreadyClaimed ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Award className="w-3.5 h-3.5 text-cozy-rose" />}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
