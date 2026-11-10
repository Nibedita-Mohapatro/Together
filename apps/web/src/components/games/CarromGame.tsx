'use client';

import React, { useState } from 'react';
import { GameAction } from '@together/shared';
import { Crosshair, Zap } from 'lucide-react';

interface CarromGameProps {
  gameState: any;
  currentUserId: string;
  onAction: (action: GameAction) => void;
  disabled?: boolean;
}

export default function CarromGame({ gameState, currentUserId, onAction, disabled }: CarromGameProps) {
  const [angle, setAngle] = useState(45);
  const [power, setPower] = useState(60);

  if (!gameState) return <div className="p-8 text-center text-cozy-dark-muted">Loading Carrom board...</div>;

  const isMyTurn = gameState.currentTurnPlayerId === currentUserId;
  const isPlayer1 = currentUserId === gameState.player1Id;

  const handleShoot = () => {
    if (!isMyTurn || disabled) return;
    onAction({
      actionId: `act_${Date.now()}`,
      sequenceNumber: gameState.moveCount + 1,
      playerId: currentUserId,
      actionType: 'STRIKE',
      payload: {
        baselineX: 250,
        angleDegrees: angle,
        power,
      },
      timestamp: new Date().toISOString(),
    });
  };

  return (
    <div className="flex flex-col items-center gap-6 max-w-xl mx-auto p-4 sm:p-6 bg-white rounded-3xl border border-cozy-rose/25 shadow-cozy">
      {/* Header */}
      <div className="w-full flex items-center justify-between pb-3 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <span className={`w-3 h-3 rounded-full ${isMyTurn ? 'bg-emerald-500 animate-pulse' : 'bg-gray-300'}`} />
          <span className="text-sm font-bold text-cozy-dark">
            {isMyTurn ? `Your Turn (${isPlayer1 ? 'White Coins' : 'Black Coins'})` : 'Partner\'s Turn'}
          </span>
        </div>
        <div className="flex items-center gap-3 text-xs font-semibold">
          <span className="text-cozy-dark">You: {isPlayer1 ? gameState.scores.player1 : gameState.scores.player2} pts</span>
          <span className="text-cozy-dark-muted">Partner: {isPlayer1 ? gameState.scores.player2 : gameState.scores.player1} pts</span>
        </div>
      </div>

      {/* SVG Board */}
      <div className="w-full max-w-md aspect-square bg-[#E8D4B8] rounded-3xl border-8 border-[#7C4A27] relative shadow-inner p-2 flex items-center justify-center overflow-hidden">
        <svg viewBox="0 0 500 500" className="w-full h-full">
          {/* 4 Corner Pockets */}
          <circle cx="25" cy="25" r="22" fill="#222" />
          <circle cx="475" cy="25" r="22" fill="#222" />
          <circle cx="25" cy="475" r="22" fill="#222" />
          <circle cx="475" cy="475" r="22" fill="#222" />

          {/* Center concentric circles */}
          <circle cx="250" cy="250" r="45" fill="none" stroke="#7C4A27" strokeWidth="2" />
          <circle cx="250" cy="250" r="10" fill="#EBA7C5" />

          {/* Baseline Lines */}
          <line x1="80" y1="420" x2="420" y2="420" stroke="#7C4A27" strokeWidth="2" strokeDasharray="4 4" />
          <line x1="80" y1="80" x2="420" y2="80" stroke="#7C4A27" strokeWidth="2" strokeDasharray="4 4" />

          {/* Coins on Board */}
          {gameState.coins
            .filter((c: any) => !c.isPocketed)
            .map((coin: any) => (
              <circle
                key={coin.id}
                cx={coin.x}
                cy={coin.y}
                r="10"
                fill={coin.type === 'queen' ? '#EF4444' : coin.type === 'white' ? '#FFFFFF' : '#2D2D2D'}
                stroke="#333"
                strokeWidth="1.5"
                className="drop-shadow-xs"
              />
            ))}
        </svg>
      </div>

      {/* Striker Aim & Power Controls */}
      <div className="w-full flex flex-col gap-4 bg-cozy-cream/60 p-4 rounded-2xl border border-cozy-cream-dark">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-cozy-dark flex items-center gap-1 mb-1">
              <Crosshair className="w-3.5 h-3.5 text-cozy-rose" /> Aim Angle: {angle}°
            </label>
            <input
              type="range"
              min="0"
              max="180"
              value={angle}
              onChange={(e) => setAngle(Number(e.target.value))}
              disabled={!isMyTurn}
              className="w-full accent-cozy-rose"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-cozy-dark flex items-center gap-1 mb-1">
              <Zap className="w-3.5 h-3.5 text-amber-500" /> Strike Power: {power}%
            </label>
            <input
              type="range"
              min="10"
              max="100"
              value={power}
              onChange={(e) => setPower(Number(e.target.value))}
              disabled={!isMyTurn}
              className="w-full accent-amber-500"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={handleShoot}
          disabled={!isMyTurn || disabled}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-cozy-rose to-cozy-lavender text-white font-semibold text-sm shadow-cozy hover:scale-101 active:scale-99 transition-all disabled:opacity-40"
        >
          {isMyTurn ? 'Strike Coin!' : 'Waiting for Partner...'}
        </button>
      </div>
    </div>
  );
}
