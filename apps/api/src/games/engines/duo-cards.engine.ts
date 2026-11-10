import { Injectable } from '@nestjs/common';
import { IGameEngine, GameAction, ActionResult, BaseGameState } from '@together/shared';

export interface DuoCard {
  id: string;
  color: 'rose' | 'lavender' | 'sage' | 'cream' | 'wild';
  type: 'number' | 'skip' | 'draw_two' | 'trade_wind' | 'wild_choice' | 'wild_four';
  value?: number;
}

export interface DuoCardsState extends BaseGameState {
  gameType: 'card_game_original';
  player1Id: string;
  player2Id: string;
  player1Hand: DuoCard[];
  player2Hand: DuoCard[];
  topDiscardCard: DuoCard;
  activeColor: 'rose' | 'lavender' | 'sage' | 'cream';
  deck: DuoCard[];
}

@Injectable()
export class DuoCardsEngine implements IGameEngine<DuoCardsState> {
  readonly gameType = 'card_game_original';

  private generateFullDeck(): DuoCard[] {
    const colors: Array<'rose' | 'lavender' | 'sage' | 'cream'> = ['rose', 'lavender', 'sage', 'cream'];
    const deck: DuoCard[] = [];
    let idCounter = 1;

    for (const color of colors) {
      // 0 to 9 numbers
      for (let v = 0; v <= 9; v++) {
        deck.push({ id: `c_${idCounter++}`, color, type: 'number', value: v });
        if (v > 0) deck.push({ id: `c_${idCounter++}`, color, type: 'number', value: v });
      }
      // Action cards
      deck.push({ id: `c_${idCounter++}`, color, type: 'skip' });
      deck.push({ id: `c_${idCounter++}`, color, type: 'draw_two' });
      deck.push({ id: `c_${idCounter++}`, color, type: 'trade_wind' });
    }

    // Wilds
    for (let i = 0; i < 4; i++) {
      deck.push({ id: `c_${idCounter++}`, color: 'wild', type: 'wild_choice' });
      deck.push({ id: `c_${idCounter++}`, color: 'wild', type: 'wild_four' });
    }

    return deck.sort(() => Math.random() - 0.5);
  }

  initializeGame(player1Id: string, player2Id: string): DuoCardsState {
    const deck = this.generateFullDeck();
    const p1Hand = deck.splice(0, 7);
    const p2Hand = deck.splice(0, 7);

    // Initial discard card (must be a number card)
    let topIdx = deck.findIndex((c) => c.type === 'number');
    if (topIdx === -1) topIdx = 0;
    const topCard = deck.splice(topIdx, 1)[0];

    return {
      gameType: 'card_game_original',
      sessionId: '',
      currentTurnPlayerId: player1Id,
      status: 'in_progress',
      winnerPlayerId: null,
      moveCount: 0,
      updatedAt: new Date().toISOString(),
      player1Id,
      player2Id,
      player1Hand: p1Hand,
      player2Hand: p2Hand,
      topDiscardCard: topCard,
      activeColor: (topCard.color === 'wild' ? 'rose' : topCard.color) as any,
      deck,
    };
  }

  validateAction(state: DuoCardsState, action: GameAction): { valid: boolean; reason?: string } {
    if (state.status !== 'in_progress') return { valid: false, reason: 'Game not active' };
    if (action.playerId !== state.currentTurnPlayerId) return { valid: false, reason: 'Not your turn' };

    if (action.actionType === 'DRAW_CARD') {
      return { valid: true };
    }

    if (action.actionType === 'PLAY_CARD') {
      const { cardId } = action.payload as { cardId: string; chosenColor?: string };
      const isPlayer1 = action.playerId === state.player1Id;
      const hand = isPlayer1 ? state.player1Hand : state.player2Hand;

      const card = hand.find((c) => c.id === cardId);
      if (!card) return { valid: false, reason: 'Card not in your hand' };

      // Wild can be played anytime
      if (card.color === 'wild') return { valid: true };

      // Match by color or value or action type
      if (card.color === state.activeColor) return { valid: true };
      if (card.type === 'number' && state.topDiscardCard.type === 'number' && card.value === state.topDiscardCard.value) {
        return { valid: true };
      }
      if (card.type !== 'number' && card.type === state.topDiscardCard.type) {
        return { valid: true };
      }

      return { valid: false, reason: 'Card does not match active color or symbol' };
    }

    return { valid: false, reason: 'Unknown action' };
  }

  applyAction(state: DuoCardsState, action: GameAction): ActionResult<DuoCardsState> {
    const isPlayer1 = action.playerId === state.player1Id;
    const nextPlayerId = isPlayer1 ? state.player2Id : state.player1Id;

    if (action.actionType === 'DRAW_CARD') {
      const deck = [...state.deck];
      if (deck.length === 0) {
        deck.push(...this.generateFullDeck());
      }
      const drawnCard = deck.pop()!;
      const newHand = isPlayer1 ? [...state.player1Hand, drawnCard] : [...state.player2Hand, drawnCard];

      return {
        success: true,
        newState: {
          ...state,
          [isPlayer1 ? 'player1Hand' : 'player2Hand']: newHand,
          deck,
          currentTurnPlayerId: nextPlayerId,
          moveCount: state.moveCount + 1,
          updatedAt: new Date().toISOString(),
        },
      };
    }

    if (action.actionType === 'PLAY_CARD') {
      const { cardId, chosenColor } = action.payload as { cardId: string; chosenColor?: 'rose' | 'lavender' | 'sage' | 'cream' };
      const activeHand = isPlayer1 ? [...state.player1Hand] : [...state.player2Hand];
      const oppHand = isPlayer1 ? [...state.player2Hand] : [...state.player1Hand];

      const cardIdx = activeHand.findIndex((c) => c.id === cardId);
      const playedCard = activeHand.splice(cardIdx, 1)[0];

      let newActiveColor = (playedCard.color === 'wild' ? chosenColor || 'rose' : playedCard.color) as any;
      let newTurnPlayerId = nextPlayerId;

      const deck = [...state.deck];

      // Handle action card effects
      if (playedCard.type === 'skip') {
        // In 1v1, skipping opponent keeps turn!
        newTurnPlayerId = action.playerId;
      } else if (playedCard.type === 'draw_two') {
        for (let i = 0; i < 2; i++) {
          if (deck.length > 0) oppHand.push(deck.pop()!);
        }
        newTurnPlayerId = action.playerId; // Bonus turn in 1v1
      } else if (playedCard.type === 'wild_four') {
        for (let i = 0; i < 4; i++) {
          if (deck.length > 0) oppHand.push(deck.pop()!);
        }
        newTurnPlayerId = action.playerId;
      } else if (playedCard.type === 'trade_wind') {
        if (activeHand.length > 0 && oppHand.length > 0) {
          const swapFromActive = activeHand.pop()!;
          const swapFromOpp = oppHand.pop()!;
          activeHand.push(swapFromOpp);
          oppHand.push(swapFromActive);
        }
      }

      const hasWon = activeHand.length === 0;

      const newState: DuoCardsState = {
        ...state,
        [isPlayer1 ? 'player1Hand' : 'player2Hand']: activeHand,
        [isPlayer1 ? 'player2Hand' : 'player1Hand']: oppHand,
        topDiscardCard: playedCard,
        activeColor: newActiveColor,
        deck,
        status: hasWon ? 'completed' : 'in_progress',
        winnerPlayerId: hasWon ? action.playerId : null,
        currentTurnPlayerId: hasWon ? undefined : newTurnPlayerId,
        moveCount: state.moveCount + 1,
        updatedAt: new Date().toISOString(),
      };

      return {
        success: true,
        newState,
        isGameOver: hasWon,
        winnerId: hasWon ? action.playerId : null,
      };
    }

    return { success: false, errorMessage: 'Invalid action' };
  }
}
