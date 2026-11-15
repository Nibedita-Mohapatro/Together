import { Injectable } from '@nestjs/common';
import { IGameEngine, GameAction, ActionResult, BaseGameState } from '@together/shared';

export interface LudoPlayer {
  id: string;
  color: 'red' | 'yellow';
  tokens: number[]; // 4 tokens: -1=yard, 0..50=outer track, 51..56=home path, 57=home
}

export interface LudoState extends BaseGameState {
  gameType: 'ludo';
  player1: LudoPlayer;
  player2: LudoPlayer;
  currentDice: number | null;
  hasRolled: boolean;
  consecutiveSixes: number;
  lastActionMessage?: string;
}

@Injectable()
export class LudoEngine implements IGameEngine<LudoState> {
  readonly gameType = 'ludo';

  private static readonly SAFE_CELLS = [0, 8, 13, 21, 26, 34, 39, 47];
  private static readonly TOTAL_TRACK_CELLS = 52;
  private static readonly HOME_POSITION = 57;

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
      player2: { id: player2Id, color: 'yellow', tokens: [-1, -1, -1, -1] },
      currentDice: null,
      hasRolled: false,
      consecutiveSixes: 0,
      lastActionMessage: 'Game started. Player 1 (Red) rolls first.',
    };
  }

  // Convert relative position (0..50) to global track position (0..51)
  private toGlobalCell(pos: number, isPlayer1: boolean): number | null {
    if (pos < 0 || pos > 50) return null; // In yard, home lane, or home
    return isPlayer1 ? pos : (pos + 26) % LudoEngine.TOTAL_TRACK_CELLS;
  }

  // Check if opponent has 2 or more tokens on a given global cell (creating a blockade)
  private hasOpponentBlockadeAtGlobal(globalCell: number, opponentTokens: number[], opponentIsPlayer1: boolean): boolean {
    let count = 0;
    for (const tPos of opponentTokens) {
      const oppGlobal = this.toGlobalCell(tPos, opponentIsPlayer1);
      if (oppGlobal === globalCell) {
        count++;
      }
    }
    return count >= 2;
  }

  // Check if a move from currentPos by roll is legal regarding blockades, track bounds and home
  private isMoveLegal(
    currentPos: number,
    roll: number,
    isPlayer1: boolean,
    opponentTokens: number[],
  ): { legal: boolean; reason?: string } {
    if (currentPos === -1) {
      if (roll !== 6) return { legal: false, reason: 'Need a 6 to enter the board' };
      const entryGlobal = isPlayer1 ? 0 : 26;
      if (this.hasOpponentBlockadeAtGlobal(entryGlobal, opponentTokens, !isPlayer1)) {
        return { legal: false, reason: 'Entry square is blocked by an opponent blockade' };
      }
      return { legal: true };
    }

    if (currentPos === LudoEngine.HOME_POSITION) {
      return { legal: false, reason: 'Token is already home' };
    }

    const targetPos = currentPos + roll;
    if (targetPos > LudoEngine.HOME_POSITION) {
      return { legal: false, reason: 'Must roll exact count to reach Home' };
    }

    // Check intermediate steps and landing square for opponent blockades
    for (let step = currentPos + 1; step <= targetPos; step++) {
      if (step <= 50) {
        const globalStep = isPlayer1 ? step : (step + 26) % LudoEngine.TOTAL_TRACK_CELLS;
        if (this.hasOpponentBlockadeAtGlobal(globalStep, opponentTokens, !isPlayer1)) {
          return { legal: false, reason: 'Path or destination is blocked by an opponent blockade' };
        }
      }
    }

    return { legal: true };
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

      const isPlayer1 = action.playerId === state.player1.id;
      const activePlayer = isPlayer1 ? state.player1 : state.player2;
      const opponentPlayer = isPlayer1 ? state.player2 : state.player1;
      const currentPos = activePlayer.tokens[tokenIndex];

      const check = this.isMoveLegal(currentPos, state.currentDice, isPlayer1, opponentPlayer.tokens);
      if (!check.legal) {
        return { valid: false, reason: check.reason };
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
      const newConsecutiveSixes = roll === 6 ? state.consecutiveSixes + 1 : 0;

      // Rule: Three consecutive sixes - the third six is cancelled and turn passes to opponent
      if (newConsecutiveSixes === 3) {
        return {
          success: true,
          newState: {
            ...state,
            currentDice: roll,
            hasRolled: false,
            consecutiveSixes: 0,
            currentTurnPlayerId: nextPlayerId,
            moveCount: state.moveCount + 1,
            lastActionMessage: 'Three consecutive sixes! Turn cancelled and passed to partner.',
            updatedAt: new Date().toISOString(),
          },
        };
      }

      // Check if player has any legal token movement available with this roll
      const hasLegalMove = activePlayer.tokens.some((pos) =>
        this.isMoveLegal(pos, roll, isPlayer1, opponentPlayer.tokens).legal,
      );

      if (!hasLegalMove) {
        // No legal moves: turn passes immediately to opponent
        return {
          success: true,
          newState: {
            ...state,
            currentDice: roll,
            hasRolled: false,
            consecutiveSixes: 0,
            currentTurnPlayerId: nextPlayerId,
            moveCount: state.moveCount + 1,
            lastActionMessage: `Rolled ${roll}, but no legal moves available. Turn passed.`,
            updatedAt: new Date().toISOString(),
          },
        };
      }

      // Player has legal moves to select
      return {
        success: true,
        newState: {
          ...state,
          currentDice: roll,
          hasRolled: true,
          consecutiveSixes: newConsecutiveSixes,
          moveCount: state.moveCount + 1,
          lastActionMessage: `Rolled a ${roll}. Select a token to move.`,
          updatedAt: new Date().toISOString(),
        },
      };
    }

    if (action.actionType === 'MOVE_TOKEN') {
      const tokenIndex = (action.payload as any).tokenIndex;
      const roll = state.currentDice!;
      const currentPos = activePlayer.tokens[tokenIndex];

      let targetPos = currentPos === -1 ? 0 : currentPos + roll;
      const updatedTokens = [...activePlayer.tokens];
      updatedTokens[tokenIndex] = targetPos;

      // Check Captures (only on outer track, not on safe squares)
      let captured = false;
      const landingGlobal = this.toGlobalCell(targetPos, isPlayer1);
      const updatedOpponentTokens = [...opponentPlayer.tokens];

      if (landingGlobal !== null && !LudoEngine.SAFE_CELLS.includes(landingGlobal)) {
        for (let i = 0; i < updatedOpponentTokens.length; i++) {
          const oppGlobal = this.toGlobalCell(updatedOpponentTokens[i], !isPlayer1);
          if (oppGlobal === landingGlobal) {
            // Opponent token captured! Send back to yard
            updatedOpponentTokens[i] = -1;
            captured = true;
          }
        }
      }

      const reachedHome = targetPos === LudoEngine.HOME_POSITION;

      // Check Win: all 4 tokens == 57
      const isWinner = updatedTokens.every((pos) => pos === LudoEngine.HOME_POSITION);

      // BONUS ROLL STACKING RULE:
      // A player receives a maximum of ONE additional roll for a completed move,
      // even if multiple bonus conditions apply (e.g. rolled 6 AND captured, or reached home).
      const qualifiesForBonus = roll === 6 || captured || reachedHome;
      const nextTurnPlayerId = qualifiesForBonus ? action.playerId : nextPlayerId;

      let msg = `Moved token ${tokenIndex + 1} to position ${targetPos}.`;
      if (captured) msg += ' Captured partner token! (+1 Bonus Roll)';
      else if (reachedHome) msg += ' Reached Home! (+1 Bonus Roll)';
      else if (roll === 6) msg += ' Rolled a 6! (+1 Bonus Roll)';

      const newState: LudoState = {
        ...state,
        [isPlayer1 ? 'player1' : 'player2']: { ...activePlayer, tokens: updatedTokens },
        [isPlayer1 ? 'player2' : 'player1']: { ...opponentPlayer, tokens: updatedOpponentTokens },
        currentDice: null,
        hasRolled: false,
        currentTurnPlayerId: isWinner ? undefined : nextTurnPlayerId,
        status: isWinner ? 'completed' : 'in_progress',
        winnerPlayerId: isWinner ? action.playerId : null,
        moveCount: state.moveCount + 1,
        lastActionMessage: msg,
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
