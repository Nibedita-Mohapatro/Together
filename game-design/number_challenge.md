# Game Design Specification: Number Challenge 1v1

## 1. Game Objective
Solve speed arithmetic and number sequence puzzles faster and more accurately than your partner over 5 competitive rounds.

## 2. Player Requirements
- Exactly 2 players.
- Simultaneous or synchronized turn-based duel.

## 3. Initial Setup
- 5 rounds of algorithmic math puzzles:
  - Round 1: Mental Math Sprint (e.g. $47 + 38 = ?$, $14 \times 6 = ?$).
  - Round 2: Missing Sequence Number (e.g. $3, 7, 15, 31, ?$).
  - Round 3: Operator Deduction (e.g. $8 \text{ [?]} 4 \text{ [?]} 2 = 18$).
  - Round 4: Target Number Builder (Use numbers $[2, 5, 8, 10]$ with $+ - \times \div$ to hit target 36).
  - Round 5: Cozy Speed Clash (Double points lightning challenge).
- Both players receive identical questions simultaneously.

## 4. Complete Rules & Turn Sequence
1. Round timer starts: 20 seconds per challenge.
2. Players submit their answer via number pad or numeric input.
3. Scoring per round:
   - First correct answer: 20 points.
   - Second correct answer (if within timer): 10 points.
   - Incorrect answer: 0 points (one retry allowed with 3s penalty).
4. After both submit or time expires, correct solution is displayed, and next round begins after 3 seconds.

## 5. Winning Conditions & Scoring
- Player with the highest accumulated score across all 5 rounds wins.
- Perfect accuracy badge (+15 bonus pts).

## 6. Draw Conditions
- Equal points after 5 rounds triggers a Sudden Death round (first to solve 1 bonus puzzle wins).

## 7. Reconnection Behaviour
- Server retains current round number, question seed, answer timestamps, and scores.

## 8. Backend Game-State Structure
```typescript
interface NumberPuzzle { id: number; question: string; correctAnswer: number; options?: number[]; timeLimitSeconds: number }
interface NumberChallengeState extends BaseGameState {
  gameType: 'number_challenge';
  currentRound: number;
  totalRounds: 5;
  currentPuzzle: NumberPuzzle;
  roundSubmissions: {
    player1?: { answer: number; isCorrect: boolean; timeTakenMs: number };
    player2?: { answer: number; isCorrect: boolean; timeTakenMs: number };
  };
  scores: { player1: number; player2: number };
}
```

## 9. Socket.IO Events
- Client -> Server: `number_challenge:submit_answer { round: number, answer: number }`
- Server -> Client: `number_challenge:round_complete { correctSolution: number, scores: object }`, `number_challenge:next_round { puzzle }`, `game:over`

## 10. Test Scenarios
1. Correct answer submitted first scores 20 points.
2. Timeout handling with 0 points awarded.
3. Round progression and score tallying.
