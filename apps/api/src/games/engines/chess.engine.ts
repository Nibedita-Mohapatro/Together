import { Injectable } from '@nestjs/common';
import { IGameEngine, GameAction, ActionResult, BaseGameState } from '@together/shared';
import { Chess } from 'chess.js';

export interface ChessState extends BaseGameState {
  gameType: 'chess';
  fen: string;
  whitePlayerId: string;
  blackPlayerId: string;
  isCheck: boolean;
  isCheckmate: boolean;
  isDraw: boolean;
  drawReason?: string;
  drawOfferedBy?: string | null;
  turn: 'w' | 'b';
  history: string[];
}

@Injectable()
export class ChessEngine implements IGameEngine<ChessState> {
  readonly gameType = 'chess';

  initializeGame(player1Id: string, player2Id: string): ChessState {
    const chess = new Chess();
    return {
      gameType: 'chess',
      sessionId: '',
      currentTurnPlayerId: player1Id, // White starts
      status: 'in_progress',
      winnerPlayerId: null,
      moveCount: 0,
      updatedAt: new Date().toISOString(),
      fen: chess.fen(),
      whitePlayerId: player1Id,
      blackPlayerId: player2Id,
      isCheck: false,
      isCheckmate: false,
      isDraw: false,
      drawOfferedBy: null,
      turn: 'w',
      history: [],
    };
  }

  validateAction(state: ChessState, action: GameAction): { valid: boolean; reason?: string } {
    if (state.status !== 'in_progress') {
      return { valid: false, reason: 'Game is not in progress' };
    }

    if (action.actionType === 'MOVE') {
      if (action.playerId !== state.currentTurnPlayerId) {
        return { valid: false, reason: 'Not your turn' };
      }
      const { from, to, promotion } = action.payload as { from: string; to: string; promotion?: string };
      if (!from || !to) {
        return { valid: false, reason: 'Source and target squares are required' };
      }
      try {
        const chess = new Chess(state.fen);
        const move = chess.move({ from, to, promotion: promotion || 'q' });
        if (!move) return { valid: false, reason: 'Illegal chess move' };
        return { valid: true };
      } catch (err: any) {
        return { valid: false, reason: err.message || 'Illegal chess move' };
      }
    }

    if (action.actionType === 'RESIGN') {
      return { valid: true };
    }

    if (action.actionType === 'OFFER_DRAW') {
      if (state.drawOfferedBy === action.playerId) {
        return { valid: false, reason: 'You have already offered a draw' };
      }
      return { valid: true };
    }

    if (action.actionType === 'ACCEPT_DRAW') {
      if (!state.drawOfferedBy || state.drawOfferedBy === action.playerId) {
        return { valid: false, reason: 'No pending draw offer to accept' };
      }
      return { valid: true };
    }

    if (action.actionType === 'DECLINE_DRAW') {
      if (!state.drawOfferedBy || state.drawOfferedBy === action.playerId) {
        return { valid: false, reason: 'No pending draw offer to decline' };
      }
      return { valid: true };
    }

    return { valid: false, reason: 'Unknown action type' };
  }

  applyAction(state: ChessState, action: GameAction): ActionResult<ChessState> {
    if (action.actionType === 'RESIGN') {
      const winnerId = action.playerId === state.whitePlayerId ? state.blackPlayerId : state.whitePlayerId;
      return {
        success: true,
        newState: {
          ...state,
          status: 'completed',
          winnerPlayerId: winnerId,
          updatedAt: new Date().toISOString(),
        },
        isGameOver: true,
        winnerId,
      };
    }

    if (action.actionType === 'OFFER_DRAW') {
      return {
        success: true,
        newState: {
          ...state,
          drawOfferedBy: action.playerId,
          updatedAt: new Date().toISOString(),
        },
      };
    }

    if (action.actionType === 'DECLINE_DRAW') {
      return {
        success: true,
        newState: {
          ...state,
          drawOfferedBy: null,
          updatedAt: new Date().toISOString(),
        },
      };
    }

    if (action.actionType === 'ACCEPT_DRAW') {
      return {
        success: true,
        newState: {
          ...state,
          status: 'completed',
          isDraw: true,
          drawReason: 'Draw agreed by mutual consent',
          winnerPlayerId: null,
          currentTurnPlayerId: undefined,
          updatedAt: new Date().toISOString(),
        },
        isGameOver: true,
        winnerId: null,
      };
    }

    const { from, to, promotion } = action.payload as { from: string; to: string; promotion?: string };
    const chess = new Chess(state.fen);
    const move = chess.move({ from, to, promotion: promotion || 'q' });

    const isCheckmate = chess.isCheckmate();
    const isDraw = chess.isDraw();
    const isGameOver = chess.isGameOver();

    let drawReason: string | undefined = undefined;
    if (isDraw) {
      if (chess.isStalemate()) drawReason = 'Stalemate';
      else if (chess.isThreefoldRepetition()) drawReason = 'Threefold repetition';
      else if (chess.isInsufficientMaterial()) drawReason = 'Insufficient material';
      else drawReason = 'Fifty-move rule';
    }

    let winnerId: string | null = null;
    if (isCheckmate) {
      winnerId = action.playerId;
    }

    const nextPlayerId = action.playerId === state.whitePlayerId ? state.blackPlayerId : state.whitePlayerId;

    const newState: ChessState = {
      ...state,
      fen: chess.fen(),
      turn: chess.turn(),
      isCheck: chess.inCheck(),
      isCheckmate,
      isDraw,
      drawReason,
      drawOfferedBy: null,
      status: isGameOver ? 'completed' : 'in_progress',
      winnerPlayerId: winnerId,
      currentTurnPlayerId: isGameOver ? undefined : nextPlayerId,
      moveCount: state.moveCount + 1,
      history: [...state.history, move.san],
      updatedAt: new Date().toISOString(),
    };

    return {
      success: true,
      newState,
      isGameOver,
      winnerId,
    };
  }
}
