'use client';

import React from 'react';
import { GameAction } from '@together/shared';
import { Heart, Sparkles, SkipForward, MessageCircle } from 'lucide-react';

interface CoupleChallengesGameProps {
  gameState: any;
  currentUserId: string;
  onAction: (action: GameAction) => void;
  disabled?: boolean;
}

export default function CoupleChallengesGame({ gameState, currentUserId, onAction, disabled }: CoupleChallengesGameProps) {
  if (!gameState) return <div className="p-8 text-center text-cozy-dark-muted">Loading Couple Challenges...</div>;

  const isMyTurn = gameState.currentTurnPlayerId === currentUserId;

  const handleComplete = () => {
    if (!isMyTurn || disabled) return;
    onAction({
      actionId: `act_${Date.now()}`,
      sequenceNumber: gameState.moveCount + 1,
      playerId: currentUserId,
      actionType: 'ANSWER_CARD',
      payload: {},
      timestamp: new Date().toISOString(),
    });
  };

  const handleSkip = () => {
    if (!isMyTurn || disabled) return;
    onAction({
      actionId: `act_${Date.now()}`,
      sequenceNumber: gameState.moveCount + 1,
      playerId: currentUserId,
      actionType: 'SKIP_CARD',
      payload: {},
      timestamp: new Date().toISOString(),
    });
  };

  const categoryNames: Record<string, string> = {
    deep_talk: 'Heart-to-Heart Deep Talk',
    memory_lane: 'Memory Lane Nostalgia',
    playful_truths: 'Playful & Cute Truths',
    cozy_dares: 'Sweet Mini-Dares',
  };

  return (
    <div className="flex flex-col items-center gap-6 max-w-lg mx-auto p-4 sm:p-6 bg-white rounded-3xl border border-cozy-rose/25 shadow-cozy">
      {/* Header */}
      <div className="w-full flex items-center justify-between pb-3 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-cozy-rose" />
          <span className="text-xs font-bold text-cozy-dark uppercase tracking-wider">
            Card {gameState.currentRound} / {gameState.totalRounds}
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-bold text-cozy-rose-dark px-3 py-1 rounded-full bg-cozy-rose/15">
          <Heart className="w-3.5 h-3.5 fill-cozy-rose text-cozy-rose" />
          <span>{gameState.connectionPoints} Connection Points</span>
        </div>
      </div>

      {/* Main Cozy Prompt Card */}
      <div className="w-full bg-gradient-to-tr from-cozy-rose/20 via-cozy-cream to-cozy-lavender/25 p-8 rounded-4xl border-2 border-cozy-rose/30 text-center space-y-4 shadow-cozy-sm min-h-[220px] flex flex-col justify-center">
        <span className="px-3 py-1 rounded-full bg-white/80 border border-cozy-rose/20 text-[11px] font-bold text-cozy-dark-muted uppercase tracking-wider self-center">
          {categoryNames[gameState.currentCard.category] || 'Together Challenge'}
        </span>
        <p className="font-display font-medium text-xl sm:text-2xl text-cozy-dark leading-snug">
          &ldquo;{gameState.currentCard.prompt}&rdquo;
        </p>
        <span className="text-xs text-cozy-dark-muted font-normal">
          {isMyTurn ? 'Answer or share your thought via voice/chat!' : 'Listen to your partner\'s answer ♡'}
        </span>
      </div>

      {/* Action Buttons */}
      <div className="w-full flex items-center gap-3">
        <button
          type="button"
          onClick={handleSkip}
          disabled={!isMyTurn || disabled}
          className="flex-1 py-3.5 rounded-2xl bg-gray-100 hover:bg-gray-200 text-cozy-dark font-medium text-xs transition-colors flex items-center justify-center gap-1.5 disabled:opacity-40"
        >
          <SkipForward className="w-3.5 h-3.5" />
          <span>Skip Comfortably</span>
        </button>

        <button
          type="button"
          onClick={handleComplete}
          disabled={!isMyTurn || disabled}
          className="flex-2 py-3.5 rounded-2xl bg-gradient-to-r from-cozy-rose to-cozy-lavender text-white font-semibold text-sm shadow-cozy hover:scale-101 active:scale-99 transition-all flex items-center justify-center gap-2 disabled:opacity-40"
        >
          <Heart className="w-4 h-4 fill-white" />
          <span>Loved It! (+10 pts)</span>
        </button>
      </div>

      {/* Privacy Guarantee Note */}
      <p className="text-[11px] text-cozy-dark-muted text-center leading-relaxed">
        🔒 Skip anytime without judgment or penalties. Designed purely for joy and connection.
      </p>
    </div>
  );
}
