import { Injectable } from '@nestjs/common';
import { IGameEngine, GameAction, ActionResult, BaseGameState } from '@together/shared';

export interface GuessWordState extends BaseGameState {
  gameType: 'guess_the_word';
  player1Id: string;
  player2Id: string;
  category: string;
  targetWord: string;
  revealedMask: string;
  guessedLetters: string[];
  mistakesCount: number;
  maxMistakes: number;
  scores: { player1: number; player2: number };
}

@Injectable()
export class GuessWordEngine implements IGameEngine<GuessWordState> {
  readonly gameType = 'guess_the_word';

  private static readonly WORD_BANK = [
    { category: 'Cozy Evening', word: 'BLANKET' },
    { category: 'Warm Drinks', word: 'CHOCOLATE' },
    { category: 'Starlit Sky', word: 'CONSTELLATION' },
    { category: 'Sweet Dessert', word: 'CUPCAKE' },
    { category: 'Nature & Bloom', word: 'SUNFLOWER' },
    { category: 'Together Vibe', word: 'SWEETHEART' },
  ];

  initializeGame(player1Id: string, player2Id: string): GuessWordState {
    const selected = GuessWordEngine.WORD_BANK[Math.floor(Math.random() * GuessWordEngine.WORD_BANK.length)];
    const mask = selected.word.split('').map(() => '_').join(' ');

    return {
      gameType: 'guess_the_word',
      sessionId: '',
      currentTurnPlayerId: player1Id,
      status: 'in_progress',
      winnerPlayerId: null,
      moveCount: 0,
      updatedAt: new Date().toISOString(),
      player1Id,
      player2Id,
      category: selected.category,
      targetWord: selected.word,
      revealedMask: mask,
      guessedLetters: [],
      mistakesCount: 0,
      maxMistakes: 6,
      scores: { player1: 0, player2: 0 },
    };
  }

  validateAction(state: GuessWordState, action: GameAction): { valid: boolean; reason?: string } {
    if (state.status !== 'in_progress') return { valid: false, reason: 'Game not active' };
    if (action.playerId !== state.currentTurnPlayerId) return { valid: false, reason: 'Not your turn' };

    if (action.actionType === 'GUESS_LETTER') {
      const { letter } = action.payload as { letter: string };
      const cleaned = (letter || '').trim().toUpperCase();
      if (!cleaned || cleaned.length !== 1 || !/[A-Z]/.test(cleaned)) {
        return { valid: false, reason: 'Must be a single valid letter A-Z' };
      }
      if (state.guessedLetters.includes(cleaned)) {
        return { valid: false, reason: `Letter "${cleaned}" already guessed` };
      }
      return { valid: true };
    }

    if (action.actionType === 'SOLVE_WORD') {
      const { word } = action.payload as { word: string };
      if (!word || word.trim().length === 0) return { valid: false, reason: 'Word cannot be empty' };
      return { valid: true };
    }

    return { valid: false, reason: 'Unknown action' };
  }

  applyAction(state: GuessWordState, action: GameAction): ActionResult<GuessWordState> {
    const isPlayer1 = action.playerId === state.player1Id;
    const nextPlayerId = isPlayer1 ? state.player2Id : state.player1Id;

    if (action.actionType === 'SOLVE_WORD') {
      const { word } = action.payload as { word: string };
      const solved = word.trim().toUpperCase() === state.targetWord;

      if (solved) {
        const newScores = {
          player1: state.scores.player1 + (isPlayer1 ? 50 : 0),
          player2: state.scores.player2 + (!isPlayer1 ? 50 : 0),
        };
        const newState: GuessWordState = {
          ...state,
          revealedMask: state.targetWord.split('').join(' '),
          scores: newScores,
          status: 'completed',
          winnerPlayerId: action.playerId,
          currentTurnPlayerId: undefined,
          moveCount: state.moveCount + 1,
          updatedAt: new Date().toISOString(),
        };
        return { success: true, newState, isGameOver: true, winnerId: action.playerId };
      } else {
        const mistakes = state.mistakesCount + 2;
        const isGameOver = mistakes >= state.maxMistakes;
        const winnerId = isGameOver ? nextPlayerId : null;

        const newState: GuessWordState = {
          ...state,
          mistakesCount: mistakes,
          status: isGameOver ? 'completed' : 'in_progress',
          winnerPlayerId: winnerId,
          currentTurnPlayerId: isGameOver ? undefined : nextPlayerId,
          moveCount: state.moveCount + 1,
          updatedAt: new Date().toISOString(),
        };
        return { success: true, newState, isGameOver, winnerId };
      }
    }

    if (action.actionType === 'GUESS_LETTER') {
      const { letter } = action.payload as { letter: string };
      const char = letter.trim().toUpperCase();

      const newGuessed = [...state.guessedLetters, char];
      const isInWord = state.targetWord.includes(char);

      let mistakes = state.mistakesCount;
      let pointsScored = 0;

      if (isInWord) {
        pointsScored = 10;
      } else {
        mistakes++;
      }

      // Rebuild mask
      const newMask = state.targetWord
        .split('')
        .map((c) => (newGuessed.includes(c) ? c : '_'))
        .join(' ');

      const isComplete = !newMask.includes('_');
      const isFailed = mistakes >= state.maxMistakes;
      const isGameOver = isComplete || isFailed;

      let winnerId: string | null = null;
      if (isComplete) winnerId = action.playerId;
      else if (isFailed) winnerId = nextPlayerId;

      const newScores = {
        player1: state.scores.player1 + (isPlayer1 ? pointsScored : 0),
        player2: state.scores.player2 + (!isPlayer1 ? pointsScored : 0),
      };

      const newState: GuessWordState = {
        ...state,
        guessedLetters: newGuessed,
        revealedMask: newMask,
        mistakesCount: mistakes,
        scores: newScores,
        status: isGameOver ? 'completed' : 'in_progress',
        winnerPlayerId: winnerId,
        currentTurnPlayerId: isGameOver ? undefined : (isInWord ? action.playerId : nextPlayerId),
        moveCount: state.moveCount + 1,
        updatedAt: new Date().toISOString(),
      };

      return {
        success: true,
        newState,
        isGameOver,
        winnerId,
      };
    }

    return { success: false, errorMessage: 'Invalid action' };
  }
}
