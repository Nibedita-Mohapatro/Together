'use client';

import React from 'react';
import { GameAction } from '@together/shared';
import { Brain, Sparkles } from 'lucide-react';

interface NumberChallengeGameProps {
  gameState: any;
  currentUserId: string;
  onAction: (action: GameAction) => void;
  disabled?: boolean;
}

export default function NumberChallengeGame({ gameState, currentUserId, onAction, disabled }: NumberChallengeGameProps) {
  if (!gameState) return <div className="p-8 text-center text-cozy-dark-muted">Loading Number Challenge...</div>;

  const isPlayer1 = currentUserId === gameState.player1Id;
  const hasAnswered = isPlayer1 ? gameState.roundAnswered?.player1 : gameState.roundAnswered?.player2;

  const handleSelectOption = (opt: number) => {
    if (hasAnswered || disabled) return;
    onAction({
      actionId: `act_${Date.now()}`,
      sequenceNumber: gameState.moveCount + 1,
      playerId: currentUserId,
      actionType: 'ANSWER',
      payload: { answer: opt },
      timestamp: new Date().toISOString(),
    });
  };

  return (
    <div className="flex flex-col items-center gap-6 max-w-md mx-auto p-4 sm:p-6 bg-white rounded-3xl border border-cozy-rose/25 shadow-cozy">
      {/* Header */}
      <div className="w-full flex items-center justify-between pb-3 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <Brain className="w-4 h-4 text-cozy-lavender-dark" />
          <span className="text-xs font-bold uppercase tracking-wider text-cozy-dark">
            Round {gameState.currentRound} / {gameState.totalRounds}
          </span>
        </div>
        <div className="flex items-center gap-3 text-xs font-semibold">
          <span className="text-cozy-rose font-bold">You: {isPlayer1 ? gameState.scores.player1 : gameState.scores.player2} pts</span>
          <span className="text-cozy-dark-muted">Partner: {isPlayer1 ? gameState.scores.player2 : gameState.scores.player1} pts</span>
        </div>
      </div>

      {/* Puzzle Card */}
      <div className="w-full bg-gradient-to-tr from-cozy-cream to-cozy-rose-light/20 p-8 rounded-3xl border border-cozy-rose/20 text-center space-y-2">
        <span className="text-[11px] font-bold text-cozy-rose-dark uppercase tracking-wider block">
          Speed Challenge
        </span>
        <div className="text-3xl font-display font-bold text-cozy-dark">
          {gameState.currentPuzzle.question}
        </div>
      </div>

      {/* Multiple-Choice Options */}
      <div className="w-full grid grid-cols-2 gap-3">
        {gameState.currentPuzzle.options.map((opt: number, idx: number) => (
          <button
            key={idx}
            type="button"
            onClick={() => handleSelectOption(opt)}
            disabled={hasAnswered || disabled}
            className={`py-4 rounded-2xl text-xl font-display font-bold transition-all border ${
              hasAnswered
                ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                : 'bg-white text-cozy-dark border-cozy-rose/30 hover:bg-cozy-rose hover:text-white shadow-xs hover:scale-102'
            }`}
          >
            {opt}
          </button>
        ))}
      </div>

      {hasAnswered && (
        <div className="w-full text-center py-2 text-xs font-semibold text-cozy-lavender-dark flex items-center justify-center gap-1.5 animate-pulse">
          <Sparkles className="w-3.5 h-3.5" /> Answer locked in! Waiting for partner to answer...
        </div>
      )}
    </div>
  );
}
