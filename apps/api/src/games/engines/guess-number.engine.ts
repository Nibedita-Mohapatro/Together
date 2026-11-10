import { Injectable } from '@nestjs/common';
import { IGameEngine, GameAction, ActionResult, BaseGameState } from '@together/shared';

export interface GuessRecord {
  playerId: string;
  guess: number;
  hint: 'TOO_HIGH' | 'TOO_LOW' | 'CORRECT';
  timestamp: string;
}

export interface GuessNumberState extends BaseGameState {
  gameType: 'guess_the_number';
  player1Id: string;
  player2Id: string;
  secretNumber: number;
  minBound: number;
  maxBound: number;
  guesses: GuessRecord[];
}

@Injectable()
export class GuessNumberEngine implements IGameEngine<GuessNumberState> {
  readonly gameType = 'guess_the_number';

  initializeGame(player1Id: string, player2Id: string): GuessNumberState {
    const secretNumber = Math.floor(Math.random() * 100) + 1;
    return {
      gameType: 'guess_the_number',
      sessionId: '',
      currentTurnPlayerId: player1Id,
      status: 'in_progress',
      winnerPlayerId: null,
      moveCount: 0,
      updatedAt: new Date().toISOString(),
      player1Id,
      player2Id,
      secretNumber,
      minBound: 1,
      maxBound: 100,
      guesses: [],
    };
  }

  validateAction(state: GuessNumberState, action: GameAction): { valid: boolean; reason?: string } {
    if (state.status !== 'in_progress') return { valid: false, reason: 'Game not active' };
    if (action.playerId !== state.currentTurnPlayerId) return { valid: false, reason: 'Not your turn' };

    const { guess } = action.payload as { guess: number };
    if (typeof guess !== 'number' || guess < 1 || guess > 100) {
      return { valid: false, reason: 'Guess must be between 1 and 100' };
    }
    return { valid: true };
  }

  applyAction(state: GuessNumberState, action: GameAction): ActionResult<GuessNumberState> {
    const { guess } = action.payload as { guess: number };
    const nextPlayerId = action.playerId === state.player1Id ? state.player2Id : state.player1Id;

    let hint: 'TOO_HIGH' | 'TOO_LOW' | 'CORRECT';
    let newMin = state.minBound;
    let newMax = state.maxBound;
    let isGameOver = false;

    if (guess === state.secretNumber) {
      hint = 'CORRECT';
      isGameOver = true;
    } else if (guess < state.secretNumber) {
      hint = 'TOO_LOW';
      if (guess >= newMin) newMin = guess + 1;
    } else {
      hint = 'TOO_HIGH';
      if (guess <= newMax) newMax = guess - 1;
    }

    const record: GuessRecord = {
      playerId: action.playerId,
      guess,
      hint,
      timestamp: new Date().toISOString(),
    };

    const newState: GuessNumberState = {
      ...state,
      minBound: newMin,
      maxBound: newMax,
      guesses: [...state.guesses, record],
      status: isGameOver ? 'completed' : 'in_progress',
      winnerPlayerId: isGameOver ? action.playerId : null,
      currentTurnPlayerId: isGameOver ? undefined : nextPlayerId,
      moveCount: state.moveCount + 1,
      updatedAt: new Date().toISOString(),
    };

    return {
      success: true,
      newState,
      isGameOver,
      winnerId: isGameOver ? action.playerId : null,
    };
  }
}
