# Game Design Specification: Word Chain 1v1

## 1. Game Objective
Maintain a fast-paced vocabulary rally where each submitted word begins with the trailing letter of the partner's prior word, before the turn countdown reaches zero.

## 2. Player Requirements
- Exactly 2 players.
- Alternating turns.

## 3. Initial Setup
- The server seeds an initial starting word (e.g., "TOGETHER").
- Trailing letter is identified (e.g. 'R').
- Player 1 must submit an English dictionary word starting with 'R' (e.g., "RAINBOW").
- Player 2 must then submit a word starting with 'W' (e.g., "WONDER").

## 4. Complete Rules & Turn Sequence
1. **Letter Matching**: The first letter of the submitted word must strictly match the last letter of the previous word (case-insensitive).
2. **Dictionary Validation**: The backend checks the word against an authoritative English dictionary wordlist.
3. **No Duplicates**: Any word used previously in the current match is permanently invalid.
4. **Minimum Length**: Words must be at least 3 letters long.
5. **Turn Timer**: 15 seconds per turn.
   - If timer expires without a valid word, the active player loses 1 Heart (each player starts with 3 Hearts).
   - If a player loses all 3 Hearts, the opponent wins the match.

## 5. Scoring & Winning Conditions
- Points awarded per word: 1 point per letter + 5 bonus points for words $\ge 7$ letters.
- Winning by partner hearts exhaustion OR highest points after 20 successful rally turns.

## 6. Draw Conditions
- Both players surviving 20 rounds with identical point totals.

## 7. Reconnection Behaviour
- Server retains the word history chain `usedWords: string[]`, active letter, hearts, scores, and active turn.

## 8. Backend Game-State Structure
```typescript
interface WordChainItem { word: string; playerId: string; points: number; timestamp: string }
interface WordChainState extends BaseGameState {
  gameType: 'word_chain';
  currentLetter: string;
  chain: WordChainItem[];
  usedWords: string[];
  hearts: { player1: number; player2: number };
  scores: { player1: number; player2: number };
  turnSecondsRemaining: number;
}
```

## 9. Socket.IO Events
- Client -> Server: `word_chain:submit_word { word: string }`
- Server -> Client: `word_chain:word_accepted { word, points, nextLetter, nextPlayerId }`, `word_chain:word_rejected { reason: string }`, `word_chain:heart_lost { playerId, heartsLeft }`, `game:over`

## 10. Test Scenarios
1. Valid word with matching letter and in dictionary succeeds.
2. Word starting with incorrect letter rejected.
3. Duplicate word previously used rejected.
4. Timer expiration deducting one heart.
