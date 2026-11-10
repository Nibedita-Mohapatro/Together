'use client';

import React from 'react';
import { GameAction } from '@together/shared';
import { Dices, Trophy, Shield } from 'lucide-react';

interface LudoGameProps {
  gameState: any;
  currentUserId: string;
  onAction: (action: GameAction) => void;
  disabled?: boolean;
}

export default function LudoGame({ gameState, currentUserId, onAction, disabled }: LudoGameProps) {
  if (!gameState) return <div className="p-8 text-center text-cozy-dark-muted">Loading Ludo board...</div>;

  const isMyTurn = gameState.currentTurnPlayerId === currentUserId;
  const isPlayer1 = currentUserId === gameState.player1.id;
  const myData = isPlayer1 ? gameState.player1 : gameState.player2;
  const oppData = isPlayer1 ? gameState.player2 : gameState.player1;

  const handleRollDice = () => {
    if (!isMyTurn || gameState.hasRolled || disabled) return;
    onAction({
      actionId: `act_${Date.now()}`,
      sequenceNumber: gameState.moveCount + 1,
      playerId: currentUserId,
      actionType: 'ROLL_DICE',
      payload: {},
      timestamp: new Date().toISOString(),
    });
  };

  const handleMoveToken = (tokenIndex: number) => {
    if (!isMyTurn || !gameState.hasRolled || disabled) return;
    onAction({
      actionId: `act_${Date.now()}`,
      sequenceNumber: gameState.moveCount + 1,
      playerId: currentUserId,
      actionType: 'MOVE_TOKEN',
      payload: { tokenIndex },
      timestamp: new Date().toISOString(),
    });
  };

  return (
    <div className="flex flex-col items-center gap-6 max-w-2xl mx-auto p-4 sm:p-6 bg-white rounded-3xl border border-cozy-rose/25 shadow-cozy">
      {/* Game Header */}
      <div className="w-full flex items-center justify-between pb-4 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <span className={`w-3 h-3 rounded-full ${isMyTurn ? 'bg-emerald-500 animate-ping' : 'bg-gray-300'}`} />
          <span className="text-sm font-bold text-cozy-dark">
            {isMyTurn ? 'Your Turn to Play!' : 'Waiting for Partner...'}
          </span>
        </div>
        <div className="text-xs font-semibold px-3 py-1 rounded-full bg-cozy-cream text-cozy-dark">
          Moves: {gameState.moveCount}
        </div>
      </div>

      {/* 1v1 Board Visualization */}
      <div className="w-full aspect-square max-w-md bg-cozy-cream/60 rounded-3xl p-4 border-2 border-cozy-rose/30 flex flex-col justify-between relative shadow-inner">
        {/* Opponent Yard (Green) */}
        <div className="flex items-center justify-between bg-emerald-50/80 p-3 rounded-2xl border border-emerald-200">
          <div className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded-full bg-emerald-500" />
            <span className="text-xs font-bold text-emerald-900">Partner (Green)</span>
          </div>
          <div className="flex gap-2">
            {oppData.tokens.map((pos: number, idx: number) => (
              <div
                key={idx}
                className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white shadow-xs ${
                  pos === -1 ? 'bg-emerald-300' : pos === 57 ? 'bg-amber-400' : 'bg-emerald-600'
                }`}
              >
                {pos === -1 ? 'Yard' : pos === 57 ? '★' : pos}
              </div>
            ))}
          </div>
        </div>

        {/* Center Track & Home Indicator */}
        <div className="my-auto py-6 text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-white border border-cozy-rose/30 shadow-xs">
            <Shield className="w-4 h-4 text-cozy-rose" />
            <span className="text-xs font-semibold text-cozy-dark">Safe Stars at 0, 8, 13, 21, 26, 34, 39, 47</span>
          </div>

          {/* Dice Display */}
          <div className="flex items-center justify-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cozy-rose to-cozy-lavender text-white flex items-center justify-center text-3xl font-display font-bold shadow-cozy-sm">
              {gameState.currentDice !== null ? gameState.currentDice : '?'}
            </div>
          </div>
        </div>

        {/* My Yard (Red) */}
        <div className="flex items-center justify-between bg-rose-50/80 p-3 rounded-2xl border border-rose-200">
          <div className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded-full bg-rose-500" />
            <span className="text-xs font-bold text-rose-900">You (Red)</span>
          </div>
          <div className="flex gap-2">
            {myData.tokens.map((pos: number, idx: number) => {
              const canMove = isMyTurn && gameState.hasRolled && ((pos === -1 && gameState.currentDice === 6) || (pos >= 0 && pos + gameState.currentDice <= 57));
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleMoveToken(idx)}
                  disabled={!canMove}
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white transition-all shadow-xs ${
                    canMove ? 'bg-rose-500 hover:scale-115 ring-2 ring-rose-400 ring-offset-1 animate-bounce' : pos === -1 ? 'bg-rose-300' : pos === 57 ? 'bg-amber-400' : 'bg-rose-600'
                  }`}
                  title={`Token ${idx + 1}: Position ${pos}`}
                >
                  {pos === -1 ? 'Y' : pos === 57 ? '★' : pos}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Control Actions */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={handleRollDice}
          disabled={!isMyTurn || gameState.hasRolled || disabled}
          className="px-6 py-3 rounded-2xl bg-gradient-to-r from-cozy-rose to-cozy-lavender text-white font-semibold text-sm shadow-cozy hover:scale-102 active:scale-98 transition-all flex items-center gap-2 disabled:opacity-40"
        >
          <Dices className="w-4 h-4" />
          <span>{gameState.hasRolled ? `Rolled ${gameState.currentDice} (Move a token)` : 'Roll Dice'}</span>
        </button>
      </div>
    </div>
  );
}
