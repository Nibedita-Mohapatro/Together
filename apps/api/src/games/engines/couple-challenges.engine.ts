import { Injectable } from '@nestjs/common';
import { IGameEngine, GameAction, ActionResult, BaseGameState } from '@together/shared';

export interface ChallengeCard {
  id: string;
  category: 'deep_talk' | 'memory_lane' | 'playful_truths' | 'cozy_dares';
  prompt: string;
}

export interface CoupleChallengesState extends BaseGameState {
  gameType: 'couple_challenges';
  player1Id: string;
  player2Id: string;
  currentRound: number;
  totalRounds: number;
  currentCard: ChallengeCard;
  connectionPoints: number;
  history: Array<{ card: ChallengeCard; answeredBy: string; skipped: boolean }>;
}

@Injectable()
export class CoupleChallengesEngine implements IGameEngine<CoupleChallengesState> {
  readonly gameType = 'couple_challenges';

  private static readonly CARDS: ChallengeCard[] = [
    { id: 'dt1', category: 'deep_talk', prompt: 'What is one thing you appreciate about our connection that you don\'t say often enough?' },
    { id: 'dt2', category: 'deep_talk', prompt: 'If we could spend an uninterrupted weekend anywhere in the world together, where would we go?' },
    { id: 'ml1', category: 'memory_lane', prompt: 'What is your favorite memory of us laughing together until our stomachs hurt?' },
    { id: 'ml2', category: 'memory_lane', prompt: 'What was your very first impression of me when we first met or spoke?' },
    { id: 'pt1', category: 'playful_truths', prompt: 'What is a funny little habit or quirk of mine that you secretly find adorable?' },
    { id: 'pt2', category: 'playful_truths', prompt: 'If I were a dessert, what kind of dessert would I be and why?' },
    { id: 'cd1', category: 'cozy_dares', prompt: 'Send a quick goofy selfie or cute expression right now in the chat!' },
    { id: 'cd2', category: 'cozy_dares', prompt: 'Give me your warmest compliment using only three single words.' },
    { id: 'dt3', category: 'deep_talk', prompt: 'What is a personal dream or goal you\'re working towards that I can support you with?' },
    { id: 'ml3', category: 'memory_lane', prompt: 'What is one song that always makes you think of me whenever it plays?' },
  ];

  initializeGame(player1Id: string, player2Id: string): CoupleChallengesState {
    return {
      gameType: 'couple_challenges',
      sessionId: '',
      currentTurnPlayerId: player1Id,
      status: 'in_progress',
      winnerPlayerId: null,
      moveCount: 0,
      updatedAt: new Date().toISOString(),
      player1Id,
      player2Id,
      currentRound: 1,
      totalRounds: 10,
      currentCard: CoupleChallengesEngine.CARDS[0],
      connectionPoints: 0,
      history: [],
    };
  }

  validateAction(state: CoupleChallengesState, action: GameAction): { valid: boolean; reason?: string } {
    if (state.status !== 'in_progress') return { valid: false, reason: 'Game not active' };
    if (action.playerId !== state.currentTurnPlayerId) return { valid: false, reason: 'Not your turn' };

    if (action.actionType === 'ANSWER_CARD' || action.actionType === 'SKIP_CARD') {
      return { valid: true };
    }
    return { valid: false, reason: 'Unknown action' };
  }

  applyAction(state: CoupleChallengesState, action: GameAction): ActionResult<CoupleChallengesState> {
    const isPlayer1 = action.playerId === state.player1Id;
    const nextPlayerId = isPlayer1 ? state.player2Id : state.player1Id;

    const isSkipped = action.actionType === 'SKIP_CARD';
    const earnedPoints = isSkipped ? 0 : 10;

    const historyRecord = {
      card: state.currentCard,
      answeredBy: action.playerId,
      skipped: isSkipped,
    };

    const nextRound = state.currentRound + 1;
    const isGameOver = nextRound > state.totalRounds;

    const nextCard = !isGameOver
      ? CoupleChallengesEngine.CARDS[(nextRound - 1) % CoupleChallengesEngine.CARDS.length]
      : state.currentCard;

    const newState: CoupleChallengesState = {
      ...state,
      currentRound: isGameOver ? state.totalRounds : nextRound,
      currentCard: nextCard,
      connectionPoints: state.connectionPoints + earnedPoints,
      history: [...state.history, historyRecord],
      status: isGameOver ? 'completed' : 'in_progress',
      winnerPlayerId: isGameOver ? state.player1Id : null, // Cooperative completion
      currentTurnPlayerId: isGameOver ? undefined : nextPlayerId,
      moveCount: state.moveCount + 1,
      updatedAt: new Date().toISOString(),
    };

    return {
      success: true,
      newState,
      isGameOver,
      winnerId: isGameOver ? state.player1Id : null,
    };
  }
}
