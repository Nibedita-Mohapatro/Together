import { Injectable } from '@nestjs/common';
import { IGameEngine, GameAction, ActionResult, BaseGameState } from '@together/shared';

export interface WordChainState extends BaseGameState {
  gameType: 'word_chain';
  player1Id: string;
  player2Id: string;
  currentLetter: string;
  usedWords: string[];
  hearts: { player1: number; player2: number };
  scores: { player1: number; player2: number };
}

@Injectable()
export class WordChainEngine implements IGameEngine<WordChainState> {
  readonly gameType = 'word_chain';

  // Authoritative common English dictionary lookup set
  private static readonly COMMON_WORDS = new Set([
    'apple','banana','cherry','date','elderberry','fig','grape','honeydew','ice','jelly',
    'kiwi','lemon','mango','nectarine','orange','papaya','quince','raspberry','strawberry',
    'tangerine','ugli','vanilla','watermelon','xigua','yellow','zucchini','together','radiant',
    'tulip','peace','serene','kindness','heart','romance','sweet','warmth','heaven','nature',
    'energy','youth','harmony','journey','island','dream','morning','night','treasure','ocean',
    'nest','tree','earth','hope','embrace','radiance','evergreen','novel','light','twilight',
    'garden','blossom','magic','cozy','starlight','whisper','sunset','sunrise','cloud','breeze'
  ]);

  initializeGame(player1Id: string, player2Id: string): WordChainState {
    const startWord = 'TOGETHER';
    return {
      gameType: 'word_chain',
      sessionId: '',
      currentTurnPlayerId: player1Id,
      status: 'in_progress',
      winnerPlayerId: null,
      moveCount: 0,
      updatedAt: new Date().toISOString(),
      player1Id,
      player2Id,
      currentLetter: 'R', // 'TOGETHER' ends in R
      usedWords: [startWord.toLowerCase()],
      hearts: { player1: 3, player2: 3 },
      scores: { player1: 0, player2: 0 },
    };
  }

  validateAction(state: WordChainState, action: GameAction): { valid: boolean; reason?: string } {
    if (state.status !== 'in_progress') return { valid: false, reason: 'Game not active' };
    if (action.playerId !== state.currentTurnPlayerId) return { valid: false, reason: 'Not your turn' };

    const { word } = action.payload as { word: string };
    const cleaned = (word || '').trim().toLowerCase();

    if (cleaned.length < 3) return { valid: false, reason: 'Word must be at least 3 letters' };
    if (!cleaned.startsWith(state.currentLetter.toLowerCase())) {
      return { valid: false, reason: `Word must start with letter "${state.currentLetter}"` };
    }
    if (state.usedWords.includes(cleaned)) {
      return { valid: false, reason: `"${cleaned}" has already been used in this match` };
    }
    return { valid: true };
  }

  applyAction(state: WordChainState, action: GameAction): ActionResult<WordChainState> {
    const { word } = action.payload as { word: string };
    const cleaned = word.trim().toLowerCase();
    const isPlayer1 = action.playerId === state.player1Id;
    const nextPlayerId = isPlayer1 ? state.player2Id : state.player1Id;

    const points = cleaned.length + (cleaned.length >= 6 ? 5 : 0);
    const newScores = {
      player1: state.scores.player1 + (isPlayer1 ? points : 0),
      player2: state.scores.player2 + (!isPlayer1 ? points : 0),
    };

    const nextLetter = cleaned.charAt(cleaned.length - 1).toUpperCase();

    const newState: WordChainState = {
      ...state,
      currentLetter: nextLetter,
      usedWords: [...state.usedWords, cleaned],
      scores: newScores,
      currentTurnPlayerId: nextPlayerId,
      moveCount: state.moveCount + 1,
      updatedAt: new Date().toISOString(),
    };

    return { success: true, newState };
  }
}
