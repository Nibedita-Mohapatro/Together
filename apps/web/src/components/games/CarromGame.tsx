'use client';

import React, { useState } from 'react';
import { GameAction } from '@together/shared';
import { Crosshair, Zap, MoveHorizontal, AlertTriangle, Info } from 'lucide-react';

interface CarromGameProps {
  gameState: any;
  currentUserId: string;
  onAction: (action: GameAction) => void;
  disabled?: boolean;
}

export default function CarromGame({ gameState, currentUserId, onAction, disabled }: CarromGameProps) {
  const [baselineX, setBaselineX] = useState(250);
  const [angle, setAngle] = useState(90);
  const [power, setPower] = useState(65);

  if (!gameState) return <div className="p-8 text-center text-cozy-dark-muted">Loading Carrom board...</div>;

  const isMyTurn = gameState.currentTurnPlayerId === currentUserId;
  const isPlayer1 = currentUserId === gameState.player1Id;
  const strikerY = isPlayer1 ? 410 : 90;

  const handleShoot = () => {
    if (!isMyTurn || disabled) return;
    onAction({
      actionId: `act_${Date.now()}`,
      sequenceNumber: gameState.moveCount + 1,
      playerId: currentUserId,
      actionType: 'STRIKE',
      payload: {
        baselineX,
        angleDegrees: angle,
        power,
      },
      timestamp: new Date().toISOString(),
    });
  };

  // Aim direction vector visualization
  const aimRad = (angle * Math.PI) / 180;
  const aimLength = (power / 100) * 80;
  const aimEndX = baselineX + Math.cos(aimRad) * aimLength;
  const aimEndY = isPlayer1 ? strikerY - Math.sin(aimRad) * aimLength : strikerY + Math.sin(aimRad) * aimLength;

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
          <span className="px-2.5 py-1 rounded-full bg-cozy-cream text-cozy-dark">
            You: {isPlayer1 ? gameState.scores.player1 : gameState.scores.player2} pts
          </span>
          <span className="px-2.5 py-1 rounded-full bg-gray-100 text-cozy-dark-muted">
            Partner: {isPlayer1 ? gameState.scores.player2 : gameState.scores.player1} pts
          </span>
        </div>
      </div>

      {/* Queen Cover Status Chip */}
      <div className="w-full flex items-center justify-between text-[11px] px-1">
        <div className="flex items-center gap-1.5">
          <span className="font-bold text-cozy-dark">Queen:</span>
          {gameState.queenCovered ? (
            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold">Covered ★ (+3 pts)</span>
          ) : gameState.waitingForCover ? (
            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-semibold animate-pulse">Pocketed! Must cover next shot</span>
          ) : (
            <span className="text-cozy-dark-muted">In play (Red coin)</span>
          )}
        </div>
        <span className="text-cozy-dark-muted">Target: 25 pts</span>
      </div>

      {/* Status / Narrative alert */}
      {gameState.lastActionMessage && (
        <div className="w-full p-2.5 rounded-2xl bg-cozy-cream/60 border border-cozy-cream-dark text-xs text-center font-medium text-cozy-dark flex items-center justify-center gap-1.5">
          {gameState.lastFoul ? <AlertTriangle className="w-3.5 h-3.5 text-rose-500" /> : <Info className="w-3.5 h-3.5 text-cozy-rose" />}
          <span>{gameState.lastActionMessage}</span>
        </div>
      )}

      {/* SVG Board */}
      <div className="w-full max-w-md aspect-square bg-[#E8D4B8] rounded-3xl border-8 border-[#7C4A27] relative shadow-inner p-2 flex items-center justify-center overflow-hidden">
        <svg viewBox="0 0 500 500" className="w-full h-full">
          {/* 4 Corner Pockets */}
          <circle cx="30" cy="30" r="24" fill="#1A1A1A" />
          <circle cx="470" cy="30" r="24" fill="#1A1A1A" />
          <circle cx="30" cy="470" r="24" fill="#1A1A1A" />
          <circle cx="470" cy="470" r="24" fill="#1A1A1A" />

          {/* Center concentric circles */}
          <circle cx="250" cy="250" r="45" fill="none" stroke="#7C4A27" strokeWidth="2" />
          <circle cx="250" cy="250" r="10" fill="#EBA7C5" />

          {/* Baseline Lines */}
          <line x1="100" y1="410" x2="400" y2="410" stroke="#7C4A27" strokeWidth="2" strokeDasharray="4 4" />
          <line x1="100" y1="90" x2="400" y2="90" stroke="#7C4A27" strokeWidth="2" strokeDasharray="4 4" />
          {/* Baseline End Circles */}
          <circle cx="100" cy="410" r="14" fill="none" stroke="#7C4A27" strokeWidth="1.5" />
          <circle cx="400" cy="410" r="14" fill="none" stroke="#7C4A27" strokeWidth="1.5" />
          <circle cx="100" cy="90" r="14" fill="none" stroke="#7C4A27" strokeWidth="1.5" />
          <circle cx="400" cy="90" r="14" fill="none" stroke="#7C4A27" strokeWidth="1.5" />

          {/* Aim Vector Indicator */}
          {isMyTurn && (
            <line
              x1={baselineX}
              y1={strikerY}
              x2={aimEndX}
              y2={aimEndY}
              stroke="#EBA7C5"
              strokeWidth="2.5"
              strokeDasharray="3 3"
            />
          )}

          {/* Active Striker */}
          {isMyTurn && (
            <circle
              cx={baselineX}
              cy={strikerY}
              r="16"
              fill="#F472B6"
              stroke="#DB2777"
              strokeWidth="2"
              className="drop-shadow-md animate-pulse"
            />
          )}

          {/* Coins on Board */}
          {gameState.coins
            .filter((c: any) => !c.isPocketed)
            .map((coin: any) => (
              <circle
                key={coin.id}
                cx={coin.x}
                cy={coin.y}
                r="12"
                fill={coin.type === 'queen' ? '#EF4444' : coin.type === 'white' ? '#FFFFFF' : '#2D2D2D'}
                stroke="#333"
                strokeWidth="1.5"
                className="drop-shadow-xs"
              />
            ))}
        </svg>
      </div>

      {/* Striker Aim, Baseline & Power Controls */}
      <div className="w-full flex flex-col gap-4 bg-cozy-cream/60 p-4 rounded-2xl border border-cozy-cream-dark">
        {/* Baseline Slider */}
        <div>
          <label className="text-xs font-semibold text-cozy-dark flex items-center justify-between mb-1">
            <span className="flex items-center gap-1">
              <MoveHorizontal className="w-3.5 h-3.5 text-cozy-rose" /> Baseline Placement: {baselineX}
            </span>
            <span className="text-[10px] text-cozy-dark-muted">[100 - 400]</span>
          </label>
          <input
            type="range"
            min="100"
            max="400"
            value={baselineX}
            onChange={(e) => setBaselineX(Number(e.target.value))}
            disabled={!isMyTurn}
            className="w-full accent-cozy-rose"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-cozy-dark flex items-center gap-1 mb-1">
              <Crosshair className="w-3.5 h-3.5 text-cozy-rose" /> Aim Angle: {angle}°
            </label>
            <input
              type="range"
              min="15"
              max="165"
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
