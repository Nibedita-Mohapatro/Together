# Game Design Specification: Sequence Duel (1v1)

## 1. Game Objective
Form two contiguous connected sequences of 5 chips of your color (horizontally, vertically, or diagonally) on a 10x10 board using playing cards.

## 2. Player Requirements
- Exactly 2 players.
- Player 1: Pink Chips. Player 2: Lavender Chips.
- Both players hold 5 cards in hand from a standard double deck (excluding Jacks).

## 3. Initial Setup
- 10x10 Sequence board. The 4 corners are "Wild/Free" cells shared by both players.
- Remaining 96 cells depict 2 occurrences of each card rank and suit (Aces, 2-10, Queens, Kings).
- Double-eyed Jacks (Two-Eyed Jacks) are Wild: Can place a chip on any open space.
- One-eyed Jacks are Anti-Wild: Can remove one of your opponent's chips (unless already part of a completed sequence).

## 4. Complete Rules & Turn Sequence
1. The active player chooses a card from their hand matching an open board cell.
2. Clicking the matching board cell places their colored chip on that space.
3. The played card is discarded, and the server automatically deals a fresh replacement card from the deck.
4. "Dead Cards": If both board locations for a card in hand are already occupied by chips, the player can turn in the dead card on their turn and draw a fresh replacement without forfeiting their move.
5. Corners count as a free chip for both players. A sequence of 4 chips connected to a corner forms a full 5-chip sequence.

## 5. Winning Conditions & Scoring
- In 1v1 play, the first player to form **2 complete sequences** of 5 chips wins the game.
- Two sequences may overlap by sharing exactly 1 chip at the intersection.

## 6. Draw Conditions & Penalties
- If the card deck is exhausted and neither player forms 2 sequences, the player with the most completed sequences (or highest chip count) wins, else Draw.
- 45-second turn timer.

## 7. Reconnection Behaviour
- Server retains the 10x10 chip matrix (`null | 'player1' | 'player2'`), private hand arrays, and discard pile.
- Resumes immediately on reconnect.

## 8. Backend Game-State Structure
```typescript
interface SequenceState extends BaseGameState {
  gameType: 'sequence';
  board: Array<Array<{ card: string; occupiedBy: 'player1' | 'player2' | 'free' | null; partOfSequence: boolean }>>;
  player1Hand: string[];
  player2Hand: string[];
  player1Sequences: number;
  player2Sequences: number;
  deckCount: number;
  lastPlayedCard?: { card: string; row: number; col: number; playerId: string };
}
```

## 9. Socket.IO Events
- Client -> Server: `sequence:play_card { card: string, row: number, col: number }`, `sequence:discard_dead_card { card: string }`
- Server -> Client: `sequence:chip_placed { row, col, playerId, sequencesCount }`, `sequence:card_drawn { newCard: string }`, `game:over`

## 10. Test Scenarios
1. Placing chip on exact matching card cell.
2. Using Two-Eyed Jack to occupy any free cell.
3. Using One-Eyed Jack to remove an opponent's uncompleted chip.
4. Completing a 5-chip row using a corner wild cell.
