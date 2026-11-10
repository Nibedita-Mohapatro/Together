export type GameType =
  | 'ludo'
  | 'chess'
  | 'sequence'
  | 'carrom'
  | 'tambola_duel'
  | 'bingo'
  | 'guess_the_number'
  | 'number_challenge'
  | 'word_chain'
  | 'word_connecting'
  | 'guess_the_word'
  | 'card_game_original'
  | 'couple_challenges';

export interface GameCatalogItem {
  id: GameType;
  title: string;
  tagline: string;
  description: string;
  minPlayers: 2;
  maxPlayers: 2;
  category: 'strategy' | 'word' | 'casual' | 'number' | 'classic' | 'social';
  estimatedMinutes: number;
  badge: 'Popular' | 'New' | 'Cozy' | 'Classic' | 'Favorite';
  accentColor: string;
  isReady: boolean;
}

export type GameSessionStatus = 'waiting' | 'in_progress' | 'completed' | 'abandoned';

export interface BaseGameState {
  gameType: GameType;
  sessionId: string;
  currentTurnPlayerId?: string;
  status: GameSessionStatus;
  winnerPlayerId?: string | null;
  moveCount: number;
  updatedAt: string;
}

export interface GameAction<TPayload = unknown> {
  actionId: string;
  sequenceNumber: number;
  playerId: string;
  actionType: string;
  payload: TPayload;
  timestamp: string;
}

export interface ActionResult<TState extends BaseGameState = BaseGameState> {
  success: boolean;
  newState?: TState;
  errorMessage?: string;
  isGameOver?: boolean;
  winnerId?: string | null;
}

/**
 * Common authoritative Game Engine Contract
 * Every modular game implements this interface
 */
export interface IGameEngine<TState extends BaseGameState = BaseGameState, TAction = unknown> {
  readonly gameType: GameType;
  initializeGame(player1Id: string, player2Id: string, options?: Record<string, unknown>): TState;
  validateAction(currentState: TState, action: GameAction<TAction>): { valid: boolean; reason?: string };
  applyAction(currentState: TState, action: GameAction<TAction>): ActionResult<TState>;
  handleDisconnection?(currentState: TState, playerId: string): ActionResult<TState>;
}
