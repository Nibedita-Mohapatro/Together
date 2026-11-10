# Game Design Specification: Bingo 1v1

## 1. Game Objective
Be the first player to achieve 5 completed lines (horizontal, vertical, or diagonal) on a 5x5 grid by alternately picking numbers.

## 2. Player Requirements
- Exactly 2 players.
- Each player has a 5x5 grid containing numbers 1 to 25 placed in custom or randomized order.

## 3. Initial Setup
- Players each receive a 5x5 matrix containing numbers 1..25.
- Both boards share the same number set (1 to 25), but the spatial layout is randomized independently for each player.
- Center cell (row 2, col 2) can optionally be a free star or standard number.

## 4. Complete Rules & Turn Sequence
1. Players alternate turns selecting a number from 1 to 25 that hasn't been picked yet.
2. When Player 1 selects number $X$, that number $X$ is immediately marked (crossed out) on BOTH Player 1's board and Player 2's board.
3. Turn passes to Player 2, who selects the next unpicked number.
4. Completing any full row of 5 marks awards 1 line (e.g. letter 'B').
5. Completing any full column awards 1 line.
6. Completing the main diagonal (top-left to bottom-right) or anti-diagonal (top-right to bottom-left) awards 1 line.
7. Total completed lines map to letters: B - I - N - G - O (5 lines = BINGO!).

## 5. Winning Conditions & Scoring
- First player whose board registers 5 completed lines achieves BINGO and wins immediately (+100 pts).
- If both reach 5 lines on the same number call, the player whose turn called the winning number wins (or a shared draw).

## 6. Draw Conditions & Penalties
- All 25 numbers called without either achieving 5 lines (unlikely with 1-25 layout) yields a draw.
- 20-second turn timer. Failing to pick auto-selects a random remaining number.

## 7. Reconnection Behaviour
- Server retains the chosen numbers array `pickedNumbers: number[]` and the layout of both grids. Reconnecting client recalculates lines seamlessly.

## 8. Backend Game-State Structure
```typescript
interface BingoState extends BaseGameState {
  gameType: 'bingo';
  player1Grid: number[][]; // 5x5
  player2Grid: number[][]; // 5x5
  markedNumbers: number[];
  player1Lines: number;
  player2Lines: number;
  lastPickedNumber: number | null;
}
```

## 9. Socket.IO Events
- Client -> Server: `bingo:pick_number { number: number }`
- Server -> Client: `bingo:number_picked { number: number, pickerId: string, player1Lines: number, player2Lines: number }`, `game:over`

## 10. Test Scenarios
1. Selecting a number marks it on both grids.
2. Detecting horizontal line completion.
3. Detecting diagonal line completion.
4. Five lines triggering game over.
