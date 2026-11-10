# Game Design Specification: Together Duo Cards (Original 1v1 Card Game)

## 1. Game Objective
Be the first player to discard all cards from your hand by matching the active discard pile's color, number, or symbol, utilizing tactical cozy action cards.

## 2. Player Requirements
- Exactly 2 players.
- Initial hand: 7 cards dealt to each player.
- Deck: 108 cards total.

## 3. Card Set & Unique Cozy Mechanics
- **4 Pastel Colors**: Rose (Red-Pink), Lavender (Purple), Sage (Green), Cream (Yellow-Amber).
- **Number Cards (0 to 9)**: 2 of each number per color (1 of zero).
- **Cozy Action Cards**:
  - **Skip Turn**: Forces the opponent to lose their turn immediately. (In 1v1, player gets another turn!).
  - **Draw Two (+2)**: Opponent draws 2 cards and skips their turn.
  - **Trade Wind**: Switches 1 random card between both players' hands.
- **Wild Cards (Colorless)**:
  - **Wild Color Choice**: Can be played on any card; the player designates the new active color.
  - **Wild Cozy Four (+4)**: Can be played on any card; player chooses the new color and opponent draws 4 cards and skips their turn.

## 4. Complete Rules & Turn Sequence
1. The server flips the top card of the draw pile to establish the discard pile. (If wild +4, flip another).
2. The active player may play a card from their hand if it matches:
   - The **Color** of the top discard card, OR
   - The **Number / Symbol** of the top discard card, OR
   - Any **Wild** card.
3. If the player has no playable card (or chooses not to play), they must draw 1 card from the draw pile. If the drawn card is playable, they may immediately play it.
4. **"Together!" Alert (Single Card Warning)**: When a player has exactly 1 card remaining in hand, they must tap the "Together!" button before ending their turn. If caught by their opponent before pressing it, they must draw 2 penalty cards.
5. In 1v1 play: Playing a **Skip** or **Draw 2** allows the player to immediately take another turn, as their opponent's only turn is skipped!

## 5. Winning Conditions & Scoring
- First player to completely empty their hand wins the match (+100 base points).
- Bonus points scored based on remaining cards in opponent's hand:
  - Number cards: Face value
  - Action cards: 20 points each
  - Wild cards: 50 points each

## 6. Draw Conditions
- Deck exhausted twice with no empty hand (exceedingly rare; winner by lowest hand point value).

## 7. Reconnection Behaviour
- Server retains the complete draw deck, discard pile, active color, and private hands for each player.

## 8. Backend Game-State Structure
```typescript
interface DuoCard {
  id: string;
  color: 'rose' | 'lavender' | 'sage' | 'cream' | 'wild';
  type: 'number' | 'skip' | 'draw_two' | 'trade_wind' | 'wild_choice' | 'wild_four';
  value?: number; // 0..9
}

interface DuoCardsState extends BaseGameState {
  gameType: 'card_game_original';
  topDiscardCard: DuoCard;
  activeColor: 'rose' | 'lavender' | 'sage' | 'cream';
  player1Hand: DuoCard[];
  player2Hand: DuoCard[];
  deckCount: number;
  lastActionMessage?: string;
  togetherCalled: { player1: boolean; player2: boolean };
}
```

## 9. Socket.IO Events
- Client -> Server: `duo_cards:play_card { cardId: string, chosenColor?: string }`, `duo_cards:draw_card`, `duo_cards:call_together`
- Server -> Client: `duo_cards:card_played { card, newTopCard, activeColor, nextPlayerId }`, `duo_cards:card_drawn { playerId, cardCount }`, `game:over`

## 10. Test Scenarios
1. Matching by color or by number succeeds.
2. Playing Draw 2 inflicts 2 cards on opponent and preserves turn in 1v1.
3. Wild card prompts and applies designated color.
4. Emptying hand concludes game with accurate score compilation.
