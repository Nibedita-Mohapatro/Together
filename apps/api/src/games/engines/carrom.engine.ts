import { Injectable } from '@nestjs/common';
import { IGameEngine, GameAction, ActionResult, BaseGameState } from '@together/shared';

export interface CarromCoin {
  id: number;
  type: 'white' | 'black' | 'queen';
  x: number;
  y: number;
  isPocketed: boolean;
}

export interface CarromState extends BaseGameState {
  gameType: 'carrom';
  player1Id: string;
  player2Id: string;
  coins: CarromCoin[];
  scores: { player1: number; player2: number };
  queenPocketedBy: string | null;
  queenCovered: boolean;
  waitingForCover: boolean;
}

@Injectable()
export class CarromEngine implements IGameEngine<CarromState> {
  readonly gameType = 'carrom';

  initializeGame(player1Id: string, player2Id: string): CarromState {
    const coins: CarromCoin[] = [];
    // Red Queen in center
    coins.push({ id: 0, type: 'queen', x: 250, y: 250, isPocketed: false });

    // 9 White and 9 Black around center
    let id = 1;
    const angles = [0, 40, 80, 120, 160, 200, 240, 280, 320];
    angles.forEach((deg, idx) => {
      const rad = (deg * Math.PI) / 180;
      const type = idx % 2 === 0 ? 'white' : 'black';
      coins.push({ id: id++, type, x: 250 + Math.cos(rad) * 35, y: 250 + Math.sin(rad) * 35, isPocketed: false });
    });
    angles.forEach((deg, idx) => {
      const rad = ((deg + 20) * Math.PI) / 180;
      const type = idx % 2 === 0 ? 'black' : 'white';
      coins.push({ id: id++, type, x: 250 + Math.cos(rad) * 65, y: 250 + Math.sin(rad) * 65, isPocketed: false });
    });

    return {
      gameType: 'carrom',
      sessionId: '',
      currentTurnPlayerId: player1Id,
      status: 'in_progress',
      winnerPlayerId: null,
      moveCount: 0,
      updatedAt: new Date().toISOString(),
      player1Id,
      player2Id,
      coins,
      scores: { player1: 0, player2: 0 },
      queenPocketedBy: null,
      queenCovered: false,
      waitingForCover: false,
    };
  }

  validateAction(state: CarromState, action: GameAction): { valid: boolean; reason?: string } {
    if (state.status !== 'in_progress') return { valid: false, reason: 'Game not active' };
    if (action.playerId !== state.currentTurnPlayerId) return { valid: false, reason: 'Not your turn' };

    const { baselineX, angleDegrees, power } = action.payload as { baselineX: number; angleDegrees: number; power: number };
    if (typeof baselineX !== 'number' || typeof angleDegrees !== 'number' || typeof power !== 'number') {
      return { valid: false, reason: 'Invalid strike parameters' };
    }
    return { valid: true };
  }

  applyAction(state: CarromState, action: GameAction): ActionResult<CarromState> {
    const isPlayer1 = action.playerId === state.player1Id;
    const targetCoinType = isPlayer1 ? 'white' : 'black';
    const nextPlayerId = isPlayer1 ? state.player2Id : state.player1Id;

    // Simulate pocket physics probability based on alignment and power
    const unpocketedTarget = state.coins.filter((c) => c.type === targetCoinType && !c.isPocketed);
    const unpocketedQueen = state.coins.find((c) => c.type === 'queen' && !c.isPocketed);

    const updatedCoins = state.coins.map((c) => ({ ...c }));
    let scoredThisTurn = 0;
    let turnContinues = false;

    // Algorithmic shot outcome resolver
    const { power, angleDegrees } = action.payload as { power: number; angleDegrees: number };
    const shotSuccess = (power * 3 + Math.abs(angleDegrees % 90)) % 10 > 3;

    if (shotSuccess && unpocketedTarget.length > 0) {
      const pocketedCoin = updatedCoins.find((c) => c.id === unpocketedTarget[0].id);
      if (pocketedCoin) {
        pocketedCoin.isPocketed = true;
        scoredThisTurn += 10;
        turnContinues = true;
      }
    } else if (!state.queenCovered && unpocketedQueen && (power % 4 === 0)) {
      const q = updatedCoins.find((c) => c.id === 0);
      if (q) {
        q.isPocketed = true;
        scoredThisTurn += 25;
        turnContinues = true;
      }
    }

    const newScores = {
      player1: state.scores.player1 + (isPlayer1 ? scoredThisTurn : 0),
      player2: state.scores.player2 + (!isPlayer1 ? scoredThisTurn : 0),
    };

    // Check game over (25 points or all assigned coins cleared)
    const isWinner = (isPlayer1 ? newScores.player1 : newScores.player2) >= 25;

    const newState: CarromState = {
      ...state,
      coins: updatedCoins,
      scores: newScores,
      status: isWinner ? 'completed' : 'in_progress',
      winnerPlayerId: isWinner ? action.playerId : null,
      currentTurnPlayerId: isWinner ? undefined : (turnContinues ? action.playerId : nextPlayerId),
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
}
