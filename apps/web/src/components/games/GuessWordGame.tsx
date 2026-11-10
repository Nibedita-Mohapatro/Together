'use client';

import React, { useState } from 'react';
import { GameAction } from '@together/shared';
import { Heart, HelpCircle, KeyRound } from 'lucide-react';

interface GuessWordGameProps {
  gameState: any;
  currentUserId: string;
  onAction: (action: GameAction) => void;
  disabled?: boolean;
}

export default function GuessWordGame({ gameState, currentUserId, onAction, disabled }: GuessWordGameProps) {
  const [solveInput, setSolveInput] = useState('');
  const [showSolveModal, setShowSolveModal] = useState(false);

  if (!gameState) return <div className="p-8 text-center text-cozy-dark-muted">Loading Guess the Word...</div>;

  const isMyTurn = gameState.currentTurnPlayerId === currentUserId;
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  const handleGuessLetter = (letter: string) => {
    if (!isMyTurn || gameState.guessedLetters.includes(letter) || disabled) return;

    onAction({
      actionId: `act_${Date.now()}`,
      sequenceNumber: gameState.moveCount + 1,
      playerId: currentUserId,
      actionType: 'GUESS_LETTER',
      payload: { letter },
      timestamp: new Date().toISOString(),
    });
  };

  const handleSolveWord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!solveInput.trim() || !isMyTurn || disabled) return;

    onAction({
      actionId: `act_${Date.now()}`,
      sequenceNumber: gameState.moveCount + 1,
      playerId: currentUserId,
      actionType: 'SOLVE_WORD',
      payload: { word: solveInput.trim() },
      timestamp: new Date().toISOString(),
    });
    setSolveInput('');
    setShowSolveModal(false);
  };

  const livesLeft = gameState.maxMistakes - gameState.mistakesCount;

  return (
    <div className="flex flex-col items-center gap-6 max-w-md mx-auto p-4 sm:p-6 bg-white rounded-3xl border border-cozy-rose/25 shadow-cozy">
      {/* Category & Hearts */}
      <div className="w-full flex items-center justify-between pb-3 border-b border-gray-100">
        <div className="flex items-center gap-1.5">
          <HelpCircle className="w-4 h-4 text-cozy-rose" />
          <span className="text-xs font-bold text-cozy-dark">Clue: {gameState.category}</span>
        </div>
        <div className="flex items-center gap-1">
          {Array.from({ length: gameState.maxMistakes }).map((_, i) => (
            <Heart
              key={i}
              className={`w-4 h-4 ${i < livesLeft ? 'fill-rose-500 text-rose-500' : 'text-gray-300'}`}
            />
          ))}
        </div>
      </div>

      {/* Secret Mask Display */}
      <div className="w-full bg-cozy-cream/70 p-6 rounded-3xl border border-cozy-cream-dark text-center">
        <div className="font-display font-bold text-3xl tracking-widest text-cozy-dark select-none">
          {gameState.revealedMask}
        </div>
      </div>

      <div className="text-xs font-semibold text-cozy-dark">
        {isMyTurn ? 'Your Turn: Pick an unrevealed letter' : 'Waiting for Partner to Guess a Letter...'}
      </div>

      {/* A-Z Letter Bank */}
      <div className="w-full grid grid-cols-7 gap-1.5">
        {letters.map((letter) => {
          const isGuessed = gameState.guessedLetters.includes(letter);
          return (
            <button
              key={letter}
              type="button"
              onClick={() => handleGuessLetter(letter)}
              disabled={!isMyTurn || isGuessed || disabled}
              className={`h-10 rounded-xl font-display font-bold text-sm transition-all ${
                isGuessed
                  ? 'bg-gray-100 text-gray-300 cursor-not-allowed'
                  : isMyTurn
                  ? 'bg-white border border-cozy-rose/30 text-cozy-dark hover:bg-cozy-rose hover:text-white shadow-xs'
                  : 'bg-white/80 border border-gray-200 text-cozy-dark'
              }`}
            >
              {letter}
            </button>
          );
        })}
      </div>

      {/* Solve Word Option */}
      <div className="w-full flex justify-end">
        <button
          type="button"
          onClick={() => setShowSolveModal(!showSolveModal)}
          disabled={!isMyTurn}
          className="text-xs text-cozy-lavender-dark hover:text-cozy-dark font-semibold flex items-center gap-1 disabled:opacity-40"
        >
          <KeyRound className="w-3.5 h-3.5" /> Solve Full Word (+50 pts)
        </button>
      </div>

      {showSolveModal && (
        <form onSubmit={handleSolveWord} className="w-full flex items-center gap-2 pt-2 border-t border-gray-100">
          <input
            type="text"
            placeholder="Enter full word guess..."
            value={solveInput}
            onChange={(e) => setSolveInput(e.target.value)}
            className="flex-1 px-4 py-2.5 rounded-xl border border-cozy-rose/30 text-xs font-semibold text-cozy-dark uppercase focus:outline-none"
          />
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-cozy-dark text-white text-xs font-bold shadow-xs"
          >
            Submit
          </button>
        </form>
      )}
    </div>
  );
}
