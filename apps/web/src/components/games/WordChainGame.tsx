'use client';

import React, { useState } from 'react';
import { GameAction } from '@together/shared';
import { Heart, Send, Sparkles } from 'lucide-react';

interface WordChainGameProps {
  gameState: any;
  currentUserId: string;
  onAction: (action: GameAction) => void;
  disabled?: boolean;
}

export default function WordChainGame({ gameState, currentUserId, onAction, disabled }: WordChainGameProps) {
  const [wordInput, setWordInput] = useState('');

  if (!gameState) return <div className="p-8 text-center text-cozy-dark-muted">Loading Word Chain...</div>;

  const isMyTurn = gameState.currentTurnPlayerId === currentUserId;
  const isPlayer1 = currentUserId === gameState.player1Id;
  const myHearts = isPlayer1 ? gameState.hearts.player1 : gameState.hearts.player2;
  const oppHearts = isPlayer1 ? gameState.hearts.player2 : gameState.hearts.player1;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const word = wordInput.trim().toUpperCase();
    if (!word || !isMyTurn || disabled) return;

    onAction({
      actionId: `act_${Date.now()}`,
      sequenceNumber: gameState.moveCount + 1,
      playerId: currentUserId,
      actionType: 'SUBMIT_WORD',
      payload: { word },
      timestamp: new Date().toISOString(),
    });
    setWordInput('');
  };

  return (
    <div className="flex flex-col items-center gap-6 max-w-md mx-auto p-4 sm:p-6 bg-white rounded-3xl border border-cozy-rose/25 shadow-cozy">
      {/* Hearts Bar */}
      <div className="w-full flex items-center justify-between pb-3 border-b border-gray-100 text-xs">
        <div className="flex items-center gap-1.5">
          <span className="font-bold text-cozy-dark">Your Lives:</span>
          {Array.from({ length: 3 }).map((_, i) => (
            <Heart
              key={i}
              className={`w-4 h-4 ${i < myHearts ? 'fill-rose-500 text-rose-500' : 'text-gray-300'}`}
            />
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          <span className="font-bold text-cozy-dark-muted">Partner:</span>
          {Array.from({ length: 3 }).map((_, i) => (
            <Heart
              key={i}
              className={`w-4 h-4 ${i < oppHearts ? 'fill-cozy-lavender-dark text-cozy-lavender-dark' : 'text-gray-300'}`}
            />
          ))}
        </div>
      </div>

      {/* Active Starting Letter Highlight */}
      <div className="w-full bg-gradient-to-tr from-cozy-rose/15 to-cozy-lavender/20 p-6 rounded-3xl border border-cozy-rose/25 text-center space-y-1">
        <span className="text-[11px] font-bold text-cozy-dark-muted uppercase tracking-wider block">
          Required Starting Letter
        </span>
        <div className="text-5xl font-display font-bold text-cozy-dark">
          {gameState.currentLetter}
        </div>
        <span className="text-xs text-cozy-rose-dark font-medium block">
          {isMyTurn ? 'Your turn! Enter a word starting with this letter' : 'Waiting for partner\'s word...'}
        </span>
      </div>

      {/* Submission Form */}
      <form onSubmit={handleSubmit} className="w-full flex items-center gap-2">
        <input
          type="text"
          placeholder={`Enter word starting with "${gameState.currentLetter}"...`}
          value={wordInput}
          onChange={(e) => setWordInput(e.target.value)}
          disabled={!isMyTurn || disabled}
          className="flex-1 px-4 py-3 rounded-2xl border border-cozy-rose/30 focus:outline-none focus:ring-2 focus:ring-cozy-rose/50 text-sm font-semibold text-cozy-dark uppercase bg-white"
        />
        <button
          type="submit"
          disabled={!isMyTurn || !wordInput.trim() || disabled}
          className="px-5 py-3 rounded-2xl bg-gradient-to-r from-cozy-rose to-cozy-lavender text-white font-semibold text-sm shadow-cozy hover:scale-102 active:scale-98 transition-all disabled:opacity-40 flex items-center gap-1.5"
        >
          <Send className="w-4 h-4" /> Rally
        </button>
      </form>

      {/* Chain History */}
      <div className="w-full flex flex-col gap-2">
        <span className="text-[11px] font-semibold text-cozy-dark-muted uppercase tracking-wider">
          Chain Rally ({gameState.usedWords.length} words):
        </span>
        <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto p-1">
          {gameState.usedWords.map((w: string, idx: number) => (
            <span
              key={idx}
              className="px-3 py-1 rounded-xl bg-cozy-cream border border-cozy-cream-dark text-xs font-bold text-cozy-dark"
            >
              {w.toUpperCase()}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
