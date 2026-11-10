# Game Design Specification: Word Connecting (Boggle-Style 1v1)

## 1. Game Objective
Trace and connect adjacent letters on a shared 4x4 letter grid to discover as many authentic English words as possible within a 2-minute timed sprint.

## 2. Player Requirements
- Exactly 2 players.
- Shared 4x4 grid, playing simultaneously.

## 3. Initial Setup
- The server generates a balanced 4x4 matrix of 16 letters using high-vowel and common consonant distributions to guarantee at least 50+ discoverable words.
- Round duration: 120 seconds (2 minutes).

## 4. Complete Rules & Turn Sequence
1. Both players inspect the identical 4x4 grid simultaneously.
2. A word is formed by dragging or selecting adjacent cells (horizontally, vertically, or diagonally).
3. A specific cell cannot be reused more than once within the same word.
4. Words must be at least 3 letters long and present in the server's dictionary.
5. **Scoring Table**:
   - 3 letters: 1 point
   - 4 letters: 2 points
   - 5 letters: 4 points
   - 6 letters: 7 points
   - 7+ letters: 11 points
6. **Common vs Unique Words**: Words found by both players award standard points to both; words found exclusively by one player award a +2 "Unique Word" bonus!

## 5. Winning Conditions & Scoring
- Player with the highest total points when the 2-minute clock expires wins.

## 6. Draw Conditions
- Equal scores when clock runs out.

## 7. Reconnection Behaviour
- Server retains the round start timestamp, 4x4 letter matrix, and submitted word sets for each player. Resumes clock calculation relative to server time.

## 8. Backend Game-State Structure
```typescript
interface WordConnectingState extends BaseGameState {
  gameType: 'word_connecting';
  grid: string[][]; // 4x4
  roundDurationSeconds: 120;
  startTime: string;
  foundWords: {
    player1: string[];
    player2: string[];
  };
  scores: { player1: number; player2: number };
  isFinished: boolean;
}
```

## 9. Socket.IO Events
- Client -> Server: `word_connecting:submit_word { word: string, path: Array<{ row: number, col: number }> }`
- Server -> Client: `word_connecting:word_accepted { word: string, points: number, totalScore: number }`, `word_connecting:word_rejected { reason: string }`, `game:over { summary: object }`

## 10. Test Scenarios
1. Valid contiguous adjacent path forms dictionary word and scores.
2. Word using disconnected non-adjacent cells rejected.
3. Word shorter than 3 letters rejected.
4. Round completion aggregating scores with unique word bonuses.
