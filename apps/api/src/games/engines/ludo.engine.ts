import { Injectable } from '@nestjs/common';
import { IGameEngine, GameAction, ActionResult, BaseGameState } from '@together/shared';

export interface LudoState extends BaseGameState {
  gameType: 'ludo';
  player1: { id: string; color: 'red'; tokens: number[] }; // 4 tokens: -1=yard, 0..51=outer track, 52..56=home-path, 57=home
  player2: { id: string; color: 'green'; tokens: number[] };
  currentDice: number | null;
  hasRolled: boolean;
  consecutiveSixes: number;
}

@Injectable()
export class LudoEngine implements IGameEngine<LudoState> {
  readonly gameType = 'ludo';

  initializeGame(player1Id: string, player2Id: string): LudoState {
    return {
      gameType: 'ludo',
      sessionId: '',
      currentTurnPlayerId: player1Id,
      status: 'in_progress',
      winnerPlayerId: null,
      moveCount: 0,
      updatedAt: new Date().toISOString(),
      player1: { id: player1Id, color: 'red', tokens: [-1, -1, -1, -1] },
      player2: { id: player2Id, color: 'green', tokens: [-1, -1, -1, -1] },
      currentDice: null,
      hasRolled: false,
      consecutiveSixes: 0,
    };
  }

  validateAction(state: LudoState, action: GameAction): { valid: boolean; reason?: string } {
    if (state.status !== 'in_progress') {
      return { valid: false, reason: 'Game is not in progress' };
    }
    if (action.playerId !== state.currentTurnPlayerId) {
      return { valid: false, reason: 'Not your turn' };
    }

    if (action.actionType === 'ROLL_DICE') {
      if (state.hasRolled) {
        return { valid: false, reason: 'You have already rolled the dice for this turn' };
      }
      return { valid: true };
    }

    if (action.actionType === 'MOVE_TOKEN') {
      if (!state.hasRolled || state.currentDice === null) {
        return { valid: false, reason: 'You must roll the dice before moving a token' };
      }
      const tokenIndex = (action.payload as any)?.tokenIndex;
      if (typeof tokenIndex !== 'number' || tokenIndex < 0 || tokenIndex > 3) {
        return { valid: false, reason: 'Invalid token index' };
      }
      return { valid: true };
    }

    return { valid: false, reason: 'Unknown action type' };
  }

  applyAction(state: LudoState, action: GameAction): ActionResult<LudoState> {
    const isPlayer1 = action.playerId === state.player1.id;
    const activePlayer = isPlayer1 ? state.player1 : state.player2;
    const opponentPlayer = isPlayer1 ? state.player2 : state.player1;
    const nextPlayerId = isPlayer1 ? state.player2.id : state.player1.id;

    if (action.actionType === 'ROLL_DICE') {
      const roll = Math.floor(Math.random() * 6) + 1;
      const consecutiveSixes = roll === 6 ? state.consecutiveSixes + 1 : 0;

      // Check if player has any playable moves
      const canMove = activePlayer.tokens.some((pos) => {
        if (pos === -1) return roll === 6;
        if (pos === 57) return false;
        return pos + roll <= 57;
      });

      // 3 consecutive sixes forfeits turn
      if (consecutiveSixes === 3 || !canMove) {
        return {
          success: true,
          newState: {
            ...state,
            currentDice: roll,
            hasRolled: false,
            consecutiveSixes: 0,
            currentTurnPlayerId: nextPlayerId,
            moveCount: state.moveCount + 1,
            updatedAt: new Date().toISOString(),
          },
        };
      }

      return {
        success: true,
        newState: {
          ...state,
          currentDice: roll,
          hasRolled: true,
          consecutiveSixes,
          moveCount: state.moveCount + 1,
          updatedAt: new Date().toISOString(),
        },
      };
    }

    if (action.actionType === 'MOVE_TOKEN') {
      const tokenIndex = (action.payload as any).tokenIndex;
      const roll = state.currentDice!;
      const currentPos = activePlayer.tokens[tokenIndex];

      let newPos = currentPos;
      if (currentPos === -1) {
        if (roll !== 6) {
          return { success: false, errorMessage: 'Need a 6 to enter the board' };
        }
        newPos = 0; // Entry cell
      } else {
        if (currentPos + roll > 57) {
          return { success: false, errorMessage: 'Must roll exact count to reach Home' };
        }
        newPos = currentPos + roll;
      }

      const updatedTokens = [...activePlayer.tokens];
      updatedTokens[tokenIndex] = newPos;

      // Check Capture
      let captured = false;
      const safeCells = [0, 8, 13, 21, 26, 34, 39, 47];
      if (newPos < 52 && !safeCells.includes(newPos)) {
        // opponent cell relative mapping (green is offset by 26)
        const opponentGlobalPos = isPlayer1 ? (newPos + 26) % 52 : (newPos + 26) % 52;
        const oppTokens = [...opponentPlayer.tokens];
        for (let i = 0; i < oppTokens.length; i++) {
          if (oppTokens[i] === opponentGlobalPos) {
            oppTokens[i] = -1; // Sent back to yard!
            captured = true;
          }
        }
        if (captured) {
          opponentPlayer.tokens = oppTokens;
        }
      }

      // Check Win: all 4 tokens == 57
      const isWinner = updatedTokens.every((pos) => pos === 57);

      const bonusTurn = roll === 6 || captured;
      const updatedTurnPlayerId = bonusTurn ? action.playerId : nextPlayerId;

      const newState: LudoState = {
        ...state,
        [isPlayer1 ? 'player1' : 'player2']: { ...activePlayer, tokens: updatedTokens },
        currentDice: null,
        hasRolled: false,
        currentTurnPlayerId: isWinner ? undefined : updatedTurnPlayerId,
        status: isWinner ? 'completed' : 'in_progress',
        winnerPlayerId: isWinner ? action.playerId : null,
        moveCount: state.moveCount + 1,
        updatedAt: new Date().toISOString(),
      };

      return {
        success: true,
        newState,
        isGameOver: isWinner,
        winnerId: isWinner ? action.playerId : null,
      };
    }

    return { success: false, errorMessage: 'Invalid action' };
  }
}
