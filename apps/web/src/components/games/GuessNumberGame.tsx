'use client';

import React, { useState } from 'react';
import { GameAction } from '@together/shared';
import { ArrowUp, ArrowDown, Check, Send } from 'lucide-react';

interface GuessNumberGameProps {
  gameState: any;
  currentUserId: string;
  onAction: (action: GameAction) => void;
  disabled?: boolean;
}

export default function GuessNumberGame({ gameState, currentUserId, onAction, disabled }: GuessNumberGameProps) {
  const [guessVal, setGuessVal] = useState<string>('');

  if (!gameState) return <div className="p-8 text-center text-cozy-dark-muted">Loading Guess the Number...</div>;

  const isMyTurn = gameState.currentTurnPlayerId === currentUserId;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(guessVal, 10);
    if (isNaN(num) || num < 1 || num > 100 || !isMyTurn || disabled) return;

    onAction({
      actionId: `act_${Date.now()}`,
      sequenceNumber: gameState.moveCount + 1,
      playerId: currentUserId,
      actionType: 'GUESS',
      payload: { guess: num },
      timestamp: new Date().toISOString(),
    });
    setGuessVal('');
  };

  return (
    <div className="flex flex-col items-center gap-6 max-w-md mx-auto p-4 sm:p-6 bg-white rounded-3xl border border-cozy-rose/25 shadow-cozy">
      {/* Turn Indicator */}
      <div data-testid="turn-indicator" className={`px-4 py-1.5 rounded-full text-xs font-bold border transition-all ${
        isMyTurn 
          ? 'bg-emerald-50 text-emerald-700 border-emerald-300 animate-pulse'
          : 'bg-cozy-cream/60 text-cozy-dark-muted border-cozy-cream-dark'
      }`}>
        {isMyTurn ? 'Your Turn to Guess!' : "Waiting for Partner's Guess..."}
      </div>

      {/* Current Range Bounds */}
      <div className="w-full bg-cozy-cream/70 p-4 rounded-2xl border border-cozy-cream-dark text-center space-y-2">
        <span className="text-[11px] uppercase tracking-wider font-bold text-cozy-dark-muted">
          Current Search Range
        </span>
        <div className="flex items-center justify-center gap-4 text-2xl font-display font-bold text-cozy-dark">
          <span data-testid="min-bound" className="text-cozy-rose">{gameState.minBound}</span>
          <span className="text-gray-300">—</span>
          <span data-testid="max-bound" className="text-cozy-lavender-dark">{gameState.maxBound}</span>
        </div>
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="w-full flex items-center gap-2">
        <input
          data-testid="guess-input"
          type="number"
          min="1"
          max="100"
          placeholder="Enter a number (1-100)..."
          value={guessVal}
          onChange={(e) => setGuessVal(e.target.value)}
          disabled={!isMyTurn || disabled}
          className="flex-1 px-4 py-3 rounded-2xl border border-cozy-rose/30 focus:outline-none focus:ring-2 focus:ring-cozy-rose/50 text-sm font-semibold text-cozy-dark bg-white"
        />
        <button
          data-testid="guess-submit"
          type="submit"
          disabled={!isMyTurn || !guessVal || disabled}
          className="px-5 py-3 rounded-2xl bg-gradient-to-r from-cozy-rose to-cozy-lavender text-white font-semibold text-sm shadow-cozy hover:scale-102 active:scale-98 transition-all disabled:opacity-40 flex items-center gap-1.5"
        >
          <Send className="w-4 h-4" /> Guess
        </button>
      </form>

      {/* Guess History Feed */}
      <div className="w-full flex flex-col gap-2 max-h-48 overflow-y-auto pr-1">
        <span className="text-[11px] font-semibold text-cozy-dark-muted uppercase tracking-wider">
          Guess History:
        </span>
        {gameState.guesses.length === 0 ? (
          <div className="text-xs text-cozy-dark-muted text-center py-4 bg-gray-50 rounded-xl">
            No guesses yet. First player to find the secret number wins!
          </div>
        ) : (
          [...gameState.guesses].reverse().map((g: any, i: number) => {
            const isMe = g.playerId === currentUserId;
            return (
              <div
                key={i}
                className={`p-2.5 rounded-xl border flex items-center justify-between text-xs font-semibold ${
                  g.hint === 'CORRECT'
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                    : isMe
                    ? 'bg-rose-50/70 border-rose-200 text-rose-900'
                    : 'bg-lavender-50/70 border-cozy-lavender/30 text-cozy-dark'
                }`}
              >
                <span>{isMe ? 'You' : 'Partner'} guessed: <strong>{g.guess}</strong></span>
                <span className="flex items-center gap-1">
                  {g.hint === 'TOO_HIGH' && (
                    <>
                      <ArrowDown className="w-3.5 h-3.5 text-rose-600" /> Too High
                    </>
                  )}
                  {g.hint === 'TOO_LOW' && (
                    <>
                      <ArrowUp className="w-3.5 h-3.5 text-blue-600" /> Too Low
                    </>
                  )}
                  {g.hint === 'CORRECT' && (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" /> Correct!
                    </>
                  )}
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
