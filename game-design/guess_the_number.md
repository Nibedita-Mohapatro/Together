# Game Design Specification: Guess the Number 1v1

## 1. Game Objective
Deduce the server's secret number (or your partner's chosen secret number) within fewer attempts and in faster time using intelligent Higher / Lower clues.

## 2. Player Requirements
- Exactly 2 players.
- Turn-based or simultaneous round-based format.
- Range: 1 to 100 (Standard) or 1 to 500 (Hard).

## 3. Initial Setup
- The server generates a secret target integer $S \in [1, 100]$ using a secure random seed.
- Both players have up to 7 attempts.
- Players take turns submitting guesses, OR each player plays simultaneously against the same secret target. In our 1v1 duel mode, players alternate guesses, receiving shared public feedback (`Too High ⬇️` or `Too Low ⬆️`) so each guess narrows the search space for both!

## 4. Complete Rules & Turn Sequence
1. Player 1 submits a guess $G_1 \in [1..100]$.
2. Server validates $G_1$:
   - If $G_1 == S$: Player 1 discovers the secret number and wins!
   - If $G_1 < S$: Server reports `TOO_LOW` (New lower bound updated: e.g. $> G_1$).
   - If $G_1 > S$: Server reports `TOO_HIGH` (New upper bound updated: e.g. $< G_1$).
3. The guess history and narrowed range $[L, H]$ are updated on both players' screens.
4. Turn passes to Player 2.
5. If max attempts (e.g. 10 total) are exhausted without a match, closest guesser or draw.

## 5. Scoring & Winning Conditions
- Correct guess lands the final blow: Winner scores 50 points + bonus points for remaining range tightness.
- Runner-up receives points proportional to closest guess distance.

## 6. Draw Conditions & Penalties
- Exceeding the current range $[L, H]$ produces a "Wasted Guess" warning.
- 25-second turn timer.

## 7. Reconnection Behaviour
- Server retains the secret number, full guess history `guesses: Array<{ playerId, guess, hint, timestamp }>`, and current bounds.

## 8. Backend Game-State Structure
```typescript
interface GuessHistoryItem { playerId: string; guess: number; hint: 'TOO_HIGH' | 'TOO_LOW' | 'CORRECT'; timestamp: string }
interface GuessNumberState extends BaseGameState {
  gameType: 'guess_the_number';
  minBound: number;
  maxBound: number;
  guesses: GuessHistoryItem[];
  maxAttempts: number;
  isGuessed: boolean;
  secretNumberRevealed?: number | null; // revealed only on game over
}
```

## 9. Socket.IO Events
- Client -> Server: `guess_number:submit { guess: number }`
- Server -> Client: `guess_number:result { guess, hint, minBound, maxBound, nextPlayerId }`, `game:over`

## 10. Test Scenarios
1. Guess lower than secret returns `TOO_LOW` and raises min bound.
2. Guess higher than secret returns `TOO_HIGH` and lowers max bound.
3. Guess equal to secret triggers victory and reveals secret.
