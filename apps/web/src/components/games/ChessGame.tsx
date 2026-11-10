'use client';

import React, { useState } from 'react';
import { GameAction } from '@together/shared';
import { AlertCircle, Flag } from 'lucide-react';

interface ChessGameProps {
  gameState: any;
  currentUserId: string;
  onAction: (action: GameAction) => void;
  disabled?: boolean;
}

export default function ChessGame({ gameState, currentUserId, onAction, disabled }: ChessGameProps) {
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);

  if (!gameState) return <div className="p-8 text-center text-cozy-dark-muted">Loading Chess board...</div>;

  const isMyTurn = gameState.currentTurnPlayerId === currentUserId;
  const isWhite = currentUserId === gameState.whitePlayerId;

  // Pure FEN parser (8x8) from server authoritative FEN
  const parseFen = (fen: string) => {
    const [boardPart] = (fen || 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1').split(' ');
    const rows = boardPart.split('/');
    return rows.map((row) => {
      const cells: (string | null)[] = [];
      for (const ch of row) {
        if (ch >= '1' && ch <= '8') {
          const emptyCount = parseInt(ch, 10);
          for (let i = 0; i < emptyCount; i++) cells.push(null);
        } else {
          cells.push(ch);
        }
      }
      return cells;
    });
  };

  const board = parseFen(gameState.fen);

  const pieceSymbols: Record<string, string> = {
    p: '♟', r: '♜', n: '♞', b: '♝', q: '♛', k: '♚',
    P: '♙', R: '♖', N: '♘', B: '♗', Q: '♕', K: '♔',
  };

  const handleSquareClick = (square: string, piece: string | null) => {
    if (!isMyTurn || disabled) return;

    if (!selectedSquare) {
      if (!piece) return;
      const pieceIsWhite = piece === piece.toUpperCase();
      if ((isWhite && pieceIsWhite) || (!isWhite && !pieceIsWhite)) {
        setSelectedSquare(square);
      }
    } else {
      if (selectedSquare === square) {
        setSelectedSquare(null);
        return;
      }

      onAction({
        actionId: `act_${Date.now()}`,
        sequenceNumber: gameState.moveCount + 1,
        playerId: currentUserId,
        actionType: 'MOVE',
        payload: {
          from: selectedSquare,
          to: square,
          promotion: 'q',
        },
        timestamp: new Date().toISOString(),
      });
      setSelectedSquare(null);
    }
  };

  const handleResign = () => {
    if (confirm('Are you sure you want to resign this chess game?')) {
      onAction({
        actionId: `act_${Date.now()}`,
        sequenceNumber: gameState.moveCount + 1,
        playerId: currentUserId,
        actionType: 'RESIGN',
        payload: {},
        timestamp: new Date().toISOString(),
      });
    }
  };

  return (
    <div className="flex flex-col items-center gap-6 max-w-xl mx-auto p-4 sm:p-6 bg-white rounded-3xl border border-cozy-rose/25 shadow-cozy">
      {/* Header */}
      <div className="w-full flex items-center justify-between pb-3 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <span className={`w-3 h-3 rounded-full ${isMyTurn ? 'bg-emerald-500 animate-pulse' : 'bg-gray-300'}`} />
          <span className="text-sm font-bold text-cozy-dark">
            {isMyTurn ? `Your Turn (${isWhite ? 'White' : 'Black'})` : 'Partner\'s Turn'}
          </span>
        </div>
        {gameState.isCheck && (
          <span className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-rose-100 text-rose-700 animate-bounce">
            <AlertCircle className="w-3.5 h-3.5" /> Check!
          </span>
        )}
      </div>

      {/* 8x8 Board */}
      <div className="w-full max-w-sm aspect-square grid grid-cols-8 rounded-2xl overflow-hidden border-2 border-cozy-dark/20 shadow-md">
        {board.map((row, rIdx) =>
          row.map((cell, cIdx) => {
            const file = String.fromCharCode('a'.charCodeAt(0) + cIdx);
            const rank = 8 - rIdx;
            const squareName = `${file}${rank}`;
            const isLight = (rIdx + cIdx) % 2 === 0;
            const isSelected = selectedSquare === squareName;

            return (
              <button
                key={squareName}
                type="button"
                onClick={() => handleSquareClick(squareName, cell)}
                className={`flex items-center justify-center text-3xl select-none transition-colors ${
                  isSelected
                    ? 'bg-amber-200'
                    : isLight
                    ? 'bg-cozy-cream'
                    : 'bg-cozy-sage/40'
                } hover:bg-cozy-lavender/30`}
              >
                {cell ? (
                  <span className={cell === cell.toUpperCase() ? 'text-amber-950 drop-shadow-xs' : 'text-gray-900 drop-shadow-xs'}>
                    {pieceSymbols[cell]}
                  </span>
                ) : null}
              </button>
            );
          }),
        )}
      </div>

      {/* Footer */}
      <div className="w-full flex items-center justify-between pt-2">
        <span className="text-xs text-cozy-dark-muted font-medium">Click your piece, then destination square</span>
        <button
          type="button"
          onClick={handleResign}
          className="text-xs text-rose-600 hover:text-rose-800 font-semibold flex items-center gap-1"
        >
          <Flag className="w-3.5 h-3.5" /> Resign
        </button>
      </div>
    </div>
  );
}
