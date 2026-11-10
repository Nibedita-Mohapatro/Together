# Game Design Specification: Couple & Friends Challenges 1v1

## 1. Game Objective
Foster intimacy, laughter, and emotional connection through curated cards of thought-provoking questions, sweet memories, and playful lighthearted mini-dares.

## 2. Player Requirements
- Exactly 2 players.
- Respectful, cozy environment. Works for couples, best friends, or long-distance pairs.

## 3. Initial Setup
- 4 Curated Categories:
  1. **Deep Talk**: Heart-to-heart philosophical & relationship reflections.
  2. **Memory Lane**: Recalling funny, sweet, and unforgettable moments spent together.
  3. **Playful Truths**: Whimsical, lighthearted preferences, quirks, and innocent secrets.
  4. **Cozy Dares**: Cute actions (e.g. send a funny selfie right now, write a 2-line poem, sing a sweet chorus).
- 10 rounds total (5 cards per player).

## 4. Complete Rules & Turn Sequence
1. Player 1 chooses a category or draws from the cozy mystery shuffle.
2. The server displays the prompt card to both players.
3. The active player answers or performs the challenge (via audio/video or chat).
4. After answering, the listening partner awards a "Heart Reaction" or clicks "Loved It!" (awards 10 connection points).
5. **Full Privacy & Skip Policy**: Any player may click **"Skip Comfortably"** at any time with ZERO judgment and ZERO penalty points. No forced disclosure of private or uncomfortable information.
6. Turn alternates to Player 2.

## 5. Winning Conditions & Scoring
- This is a cooperative connection experience rather than cutthroat competition!
- Both players accumulate a shared "Together Heart Meter".
- Reaching 80+ collective connection points unlocks a custom celebratory anniversary/friendship keepsake card.

## 6. Draw / Completion Conditions
- Match concludes after 10 prompt rounds with a shared summary of favorite memories shared.

## 7. Reconnection Behaviour
- Server retains the drawn card history, current card, skipped count, and cumulative heart points.

## 8. Backend Game-State Structure
```typescript
interface ChallengeCard { id: string; category: 'deep_talk' | 'memory_lane' | 'playful_truths' | 'cozy_dares'; prompt: string }
interface CoupleChallengesState extends BaseGameState {
  gameType: 'couple_challenges';
  currentRound: number;
  totalRounds: 10;
  currentCard: ChallengeCard | null;
  completedCards: Array<{ card: ChallengeCard; answeredBy: string; reactionEmoji?: string }>;
  connectionPoints: number;
  skipsUsed: { player1: number; player2: number };
}
```

## 9. Socket.IO Events
- Client -> Server: `couple_challenges:draw_card { category?: string }`, `couple_challenges:complete_card { reactionEmoji: string }`, `couple_challenges:skip_card`
- Server -> Client: `couple_challenges:card_drawn { card }`, `couple_challenges:card_completed { connectionPoints: number }`, `game:over`

## 10. Test Scenarios
1. Drawing card from selected category.
2. Answering card increments shared connection points.
3. Skipping card seamlessly advances round without penalty.
4. Summary celebration screen triggers after 10 rounds.
