# Game Design Specification: Guess the Word 1v1

## 1. Game Objective
Uncover a secret themed word by guessing constituent letters or solving the full word before exceeding 6 incorrect guesses.

## 2. Player Requirements
- Exactly 2 players.
- Alternating turn-based guessing against a shared secret word, OR dual simultaneous rounds with 3 words. In our cozy 1v1 mode: Players take turns guessing letters on a shared word board.

## 3. Initial Setup
- The server selects a charming English word (5 to 8 letters) along with a cute category clue (e.g. "Category: Cozy Evening", Target: "BLANKET").
- Word starts completely masked: `_ _ _ _ _ _ _`.
- Shared bank of 6 allowable mistake petals (visualized as flower petals or hearts).

## 4. Complete Rules & Turn Sequence
1. Player 1 selects an unrevealed letter from A to Z.
2. Server validates letter:
   - **Correct**: All instances of that letter in the word are revealed. Player 1 earns 10 points per revealed letter and retains turn (or turn passes).
   - **Incorrect**: One petal/heart is lost. Turn passes to Player 2.
3. **Solve Attempt**: A player can attempt to guess the full word at once.
   - If correct: Solves the remaining letters and earns 50 bonus points!
   - If wrong: Loses 2 hearts and turn passes.
4. If all letters are revealed, the round concludes.
5. If all 6 hearts are exhausted, the word is revealed and round ends with 0 bonus.

## 5. Winning Conditions & Scoring
- 3 rounds played. The player with the highest cumulative points across 3 rounds wins the match.

## 6. Draw Conditions
- Equal points after 3 rounds.

## 7. Reconnection Behaviour
- Server retains the secret word, category, revealed letter set, wrong letter set, lives left, and score tally.

## 8. Backend Game-State Structure
```typescript
interface GuessWordState extends BaseGameState {
  gameType: 'guess_the_word';
  currentRound: number;
  totalRounds: 3;
  category: string;
  wordLength: number;
  revealedMask: string; // e.g. "B L _ _ K E T"
  guessedLetters: string[];
  wrongGuessesCount: number;
  maxWrongGuesses: 6;
  scores: { player1: number; player2: number };
}
```

## 9. Socket.IO Events
- Client -> Server: `guess_word:guess_letter { letter: string }`, `guess_word:solve_word { word: string }`
- Server -> Client: `guess_word:letter_result { letter, isCorrect, occurrences, mask, wrongGuessesLeft }`, `game:over`

## 10. Test Scenarios
1. Correct letter reveals all matching positions.
2. Already guessed letter returns warning without penalizing lives.
3. Incorrect letter increments wrong count and changes turn.
4. Full word solve finishes round with bonus points.
