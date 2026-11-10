import { Injectable } from '@nestjs/common';
import { IGameEngine, GameAction, ActionResult, BaseGameState } from '@together/shared';

export interface GridCoord {
  row: number;
  col: number;
}

export interface WordConnectingState extends BaseGameState {
  gameType: 'word_connecting';
  player1Id: string;
  player2Id: string;
  grid: string[][]; // 4x4
  foundWords: {
    player1: string[];
    player2: string[];
  };
  scores: { player1: number; player2: number };
}

@Injectable()
export class WordConnectingEngine implements IGameEngine<WordConnectingState> {
  readonly gameType = 'word_connecting';

  private static readonly VOWELS = ['A', 'E', 'I', 'O', 'U'];
  private static readonly CONSONANTS = ['B', 'C', 'D', 'F', 'G', 'H', 'L', 'M', 'N', 'P', 'R', 'S', 'T', 'W'];

  initializeGame(player1Id: string, player2Id: string): WordConnectingState {
    const letters: string[] = [];
    // Ensure balanced vowels and consonants for high word density
    for (let i = 0; i < 6; i++) {
      letters.push(WordConnectingEngine.VOWELS[Math.floor(Math.random() * WordConnectingEngine.VOWELS.length)]);
    }
    for (let i = 0; i < 10; i++) {
      letters.push(WordConnectingEngine.CONSONANTS[Math.floor(Math.random() * WordConnectingEngine.CONSONANTS.length)]);
    }
    letters.sort(() => Math.random() - 0.5);

    const grid: string[][] = [];
    for (let r = 0; r < 4; r++) {
      grid.push(letters.slice(r * 4, r * 4 + 4));
    }

    return {
      gameType: 'word_connecting',
      sessionId: '',
      currentTurnPlayerId: player1Id,
      status: 'in_progress',
      winnerPlayerId: null,
      moveCount: 0,
      updatedAt: new Date().toISOString(),
      player1Id,
      player2Id,
      grid,
      foundWords: { player1: [], player2: [] },
      scores: { player1: 0, player2: 0 },
    };
  }

  validateAction(state: WordConnectingState, action: GameAction): { valid: boolean; reason?: string } {
    if (state.status !== 'in_progress') return { valid: false, reason: 'Game not active' };

    const { word, path } = action.payload as { word: string; path: GridCoord[] };
    const cleaned = (word || '').trim().toUpperCase();

    if (cleaned.length < 3) return { valid: false, reason: 'Word must be at least 3 letters' };
    if (!path || path.length !== cleaned.length) return { valid: false, reason: 'Path length mismatch' };

    // Verify each coordinate is adjacent and unused
    const seen = new Set<string>();
    for (let i = 0; i < path.length; i++) {
      const { row, col } = path[i];
      if (row < 0 || row > 3 || col < 0 || col > 3) return { valid: false, reason: 'Out of bounds' };

      const key = `${row},${col}`;
      if (seen.has(key)) return { valid: false, reason: 'Cannot reuse the same tile in one word' };
      seen.add(key);

      if (state.grid[row][col] !== cleaned[i]) {
        return { valid: false, reason: 'Path letter does not match grid letter' };
      }

      if (i > 0) {
        const prev = path[i - 1];
        if (Math.abs(prev.row - row) > 1 || Math.abs(prev.col - col) > 1) {
          return { valid: false, reason: 'Letters must be strictly adjacent' };
        }
      }
    }

    const isPlayer1 = action.playerId === state.player1Id;
    const userWords = isPlayer1 ? state.foundWords.player1 : state.foundWords.player2;
    if (userWords.includes(cleaned)) return { valid: false, reason: 'You have already found this word' };

    return { valid: true };
  }

  applyAction(state: WordConnectingState, action: GameAction): ActionResult<WordConnectingState> {
    const { word } = action.payload as { word: string };
    const cleaned = word.trim().toUpperCase();
    const isPlayer1 = action.playerId === state.player1Id;

    const points = cleaned.length >= 6 ? 6 : cleaned.length >= 4 ? 3 : 1;

    const newFoundWords = {
      player1: isPlayer1 ? [...state.foundWords.player1, cleaned] : state.foundWords.player1,
      player2: !isPlayer1 ? [...state.foundWords.player2, cleaned] : state.foundWords.player2,
    };

    const newScores = {
      player1: state.scores.player1 + (isPlayer1 ? points : 0),
      player2: state.scores.player2 + (!isPlayer1 ? points : 0),
    };

    const newState: WordConnectingState = {
      ...state,
      foundWords: newFoundWords,
      scores: newScores,
      moveCount: state.moveCount + 1,
      updatedAt: new Date().toISOString(),
    };

    return { success: true, newState };
  }
}
