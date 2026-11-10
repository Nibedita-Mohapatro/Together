'use client';

import React, { useState } from 'react';
import { GameAction } from '@together/shared';
import { Sparkles, Layers, AlertCircle } from 'lucide-react';

interface DuoCardsGameProps {
  gameState: any;
  currentUserId: string;
  onAction: (action: GameAction) => void;
  disabled?: boolean;
}

export default function DuoCardsGame({ gameState, currentUserId, onAction, disabled }: DuoCardsGameProps) {
  const [wildCardToPlay, setWildCardToPlay] = useState<string | null>(null);

  if (!gameState) return <div className="p-8 text-center text-cozy-dark-muted">Loading Duo Cards...</div>;

  const isMyTurn = gameState.currentTurnPlayerId === currentUserId;
  const isPlayer1 = currentUserId === gameState.player1Id;
  const myHand = isPlayer1 ? gameState.player1Hand : gameState.player2Hand;
  const oppHand = isPlayer1 ? gameState.player2Hand : gameState.player1Hand;

  const colorStyles: Record<string, string> = {
    rose: 'bg-rose-500 text-white border-rose-600',
    lavender: 'bg-cozy-lavender-dark text-white border-cozy-lavender-dark',
    sage: 'bg-emerald-600 text-white border-emerald-700',
    cream: 'bg-amber-400 text-cozy-dark border-amber-500',
    wild: 'bg-gradient-to-tr from-rose-500 via-amber-400 to-indigo-500 text-white border-white',
  };

  const handlePlayCard = (card: any) => {
    if (!isMyTurn || disabled) return;

    if (card.color === 'wild') {
      setWildCardToPlay(card.id);
      return;
    }

    onAction({
      actionId: `act_${Date.now()}`,
      sequenceNumber: gameState.moveCount + 1,
      playerId: currentUserId,
      actionType: 'PLAY_CARD',
      payload: { cardId: card.id },
      timestamp: new Date().toISOString(),
    });
  };

  const handlePickWildColor = (chosenColor: string) => {
    if (!wildCardToPlay || !isMyTurn || disabled) return;

    onAction({
      actionId: `act_${Date.now()}`,
      sequenceNumber: gameState.moveCount + 1,
      playerId: currentUserId,
      actionType: 'PLAY_CARD',
      payload: { cardId: wildCardToPlay, chosenColor },
      timestamp: new Date().toISOString(),
    });
    setWildCardToPlay(null);
  };

  const handleDrawCard = () => {
    if (!isMyTurn || disabled) return;

    onAction({
      actionId: `act_${Date.now()}`,
      sequenceNumber: gameState.moveCount + 1,
      playerId: currentUserId,
      actionType: 'DRAW_CARD',
      payload: {},
      timestamp: new Date().toISOString(),
    });
  };

  return (
    <div className="flex flex-col items-center gap-6 max-w-2xl mx-auto p-4 sm:p-6 bg-white rounded-3xl border border-cozy-rose/25 shadow-cozy">
      {/* Turn & Status Header */}
      <div className="w-full flex items-center justify-between pb-3 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <span className={`w-3 h-3 rounded-full ${isMyTurn ? 'bg-emerald-500 animate-pulse' : 'bg-gray-300'}`} />
          <span className="text-sm font-bold text-cozy-dark">
            {isMyTurn ? 'Your Turn to Play a Card' : 'Partner\'s Turn'}
          </span>
        </div>
        <div className="text-xs font-semibold text-cozy-dark-muted">
          Partner has {oppHand.length} cards remaining
        </div>
      </div>

      {/* Discard & Draw Deck Center */}
      <div className="flex items-center justify-center gap-8 py-4">
        {/* Draw Pile */}
        <button
          type="button"
          onClick={handleDrawCard}
          disabled={!isMyTurn || disabled}
          className="w-24 h-36 rounded-2xl bg-gradient-to-br from-cozy-dark to-gray-800 text-white font-display font-bold text-sm shadow-cozy flex flex-col items-center justify-center gap-1 hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
        >
          <Layers className="w-5 h-5" />
          <span>Draw Card</span>
          <span className="text-[10px] text-gray-400">({gameState.deck?.length || 'Deck'})</span>
        </button>

        {/* Top Discard Card */}
        <div className="flex flex-col items-center gap-2">
          <div
            className={`w-24 h-36 rounded-2xl border-2 shadow-cozy-lg flex flex-col items-center justify-between p-3 ${
              colorStyles[gameState.topDiscardCard.color]
            }`}
          >
            <span className="text-xs font-bold self-start">{gameState.topDiscardCard.type === 'number' ? gameState.topDiscardCard.value : gameState.topDiscardCard.type.replace('_', ' ')}</span>
            <span className="text-3xl font-display font-bold">{gameState.topDiscardCard.type === 'number' ? gameState.topDiscardCard.value : '★'}</span>
            <span className="text-[10px] font-semibold self-end">{gameState.topDiscardCard.color}</span>
          </div>
          <span className="text-xs font-bold text-cozy-dark flex items-center gap-1">
            Active Color: <strong className="capitalize text-cozy-rose-dark">{gameState.activeColor}</strong>
          </span>
        </div>
      </div>

      {/* Color Selection Modal for Wild Card */}
      {wildCardToPlay && (
        <div className="bg-cozy-cream p-4 rounded-2xl border border-cozy-cream-dark text-center space-y-2 animate-in zoom-in-95">
          <span className="text-xs font-bold text-cozy-dark">Choose the new active color:</span>
          <div className="flex gap-2 justify-center">
            {['rose', 'lavender', 'sage', 'cream'].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => handlePickWildColor(c)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize ${colorStyles[c]}`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Player Hand Cards */}
      <div className="w-full flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-cozy-dark">Your Cards ({myHand.length}):</span>
          {myHand.length === 1 && (
            <span className="px-3 py-1 rounded-full bg-rose-500 text-white text-xs font-bold animate-bounce">
              Together! ♡ (1 card left!)
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-2 justify-center py-2">
          {myHand.map((card: any, idx: number) => (
            <button
              key={idx}
              type="button"
              onClick={() => handlePlayCard(card)}
              disabled={!isMyTurn || disabled}
              className={`w-16 h-24 rounded-xl border flex flex-col justify-between p-2 shadow-sm transition-all hover:-translate-y-2 hover:shadow-md ${
                colorStyles[card.color]
              } disabled:opacity-60`}
            >
              <span className="text-[10px] font-bold self-start">{card.type === 'number' ? card.value : card.type.slice(0, 4)}</span>
              <span className="text-base font-display font-bold self-center">{card.type === 'number' ? card.value : '★'}</span>
              <span className="text-[8px] self-end">{card.color}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
