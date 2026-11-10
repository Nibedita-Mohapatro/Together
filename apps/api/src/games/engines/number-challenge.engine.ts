import { Injectable } from '@nestjs/common';
import { IGameEngine, GameAction, ActionResult, BaseGameState } from '@together/shared';

export interface NumberChallengePuzzle {
  round: number;
  question: string;
  options: number[];
  correctAnswer: number;
}

export interface NumberChallengeState extends BaseGameState {
  gameType: 'number_challenge';
  player1Id: string;
  player2Id: string;
  currentRound: number;
  totalRounds: number;
  currentPuzzle: NumberChallengePuzzle;
  scores: { player1: number; player2: number };
  roundAnswered: { player1?: boolean; player2?: boolean };
}

@Injectable()
export class NumberChallengeEngine implements IGameEngine<NumberChallengeState> {
  readonly gameType = 'number_challenge';

  private static readonly PUZZLES: NumberChallengePuzzle[] = [
    { round: 1, question: '47 + 38 = ?', options: [75, 85, 83, 95], correctAnswer: 85 },
    { round: 2, question: '14 × 6 = ?', options: [74, 84, 86, 94], correctAnswer: 84 },
    { round: 3, question: 'Sequence: 3, 7, 15, 31, ?', options: [47, 55, 63, 65], correctAnswer: 63 },
    { round: 4, question: '120 ÷ 8 + 19 = ?', options: [31, 34, 35, 39], correctAnswer: 34 },
    { round: 5, question: 'Sequence: 2, 6, 18, 54, ?', options: [108, 144, 162, 180], correctAnswer: 162 },
  ];

  initializeGame(player1Id: string, player2Id: string): NumberChallengeState {
    return {
      gameType: 'number_challenge',
      sessionId: '',
      currentTurnPlayerId: player1Id,
      status: 'in_progress',
      winnerPlayerId: null,
      moveCount: 0,
      updatedAt: new Date().toISOString(),
      player1Id,
      player2Id,
      currentRound: 1,
      totalRounds: 5,
      currentPuzzle: NumberChallengeEngine.PUZZLES[0],
      scores: { player1: 0, player2: 0 },
      roundAnswered: {},
    };
  }

  validateAction(state: NumberChallengeState, action: GameAction): { valid: boolean; reason?: string } {
    if (state.status !== 'in_progress') return { valid: false, reason: 'Game not active' };

    const { answer } = action.payload as { answer: number };
    if (typeof answer !== 'number') return { valid: false, reason: 'Numeric answer required' };

    const isPlayer1 = action.playerId === state.player1Id;
    if (isPlayer1 && state.roundAnswered.player1) return { valid: false, reason: 'Already answered this round' };
    if (!isPlayer1 && state.roundAnswered.player2) return { valid: false, reason: 'Already answered this round' };

    return { valid: true };
  }

  applyAction(state: NumberChallengeState, action: GameAction): ActionResult<NumberChallengeState> {
    const { answer } = action.payload as { answer: number };
    const isPlayer1 = action.playerId === state.player1Id;
    const isCorrect = answer === state.currentPuzzle.correctAnswer;

    const points = isCorrect ? 20 : 0;
    const newScores = {
      player1: state.scores.player1 + (isPlayer1 ? points : 0),
      player2: state.scores.player2 + (!isPlayer1 ? points : 0),
    };

    const newAnswered = {
      ...state.roundAnswered,
      [isPlayer1 ? 'player1' : 'player2']: true,
    };

    const bothAnswered = newAnswered.player1 && newAnswered.player2;

    if (bothAnswered) {
      const nextRound = state.currentRound + 1;
      const isGameOver = nextRound > state.totalRounds;

      let winnerId: string | null = null;
      if (isGameOver) {
        if (newScores.player1 > newScores.player2) winnerId = state.player1Id;
        else if (newScores.player2 > newScores.player1) winnerId = state.player2Id;
      }

      const nextPuzzle = !isGameOver ? NumberChallengeEngine.PUZZLES[nextRound - 1] : state.currentPuzzle;

      const newState: NumberChallengeState = {
        ...state,
        currentRound: isGameOver ? state.totalRounds : nextRound,
        currentPuzzle: nextPuzzle,
        scores: newScores,
        roundAnswered: {},
        status: isGameOver ? 'completed' : 'in_progress',
        winnerPlayerId: winnerId,
        moveCount: state.moveCount + 1,
        updatedAt: new Date().toISOString(),
      };

      return { success: true, newState, isGameOver, winnerId };
    }

    const newState: NumberChallengeState = {
      ...state,
      scores: newScores,
      roundAnswered: newAnswered,
      moveCount: state.moveCount + 1,
      updatedAt: new Date().toISOString(),
    };

    return { success: true, newState };
  }
}
