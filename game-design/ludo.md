# Game Design Specification: Ludo 1v1

## 1. Game Objective
Be the first player to navigate all 4 of your colored tokens around the authoritative shared track from the Yard to Home base.

## 2. Player Requirements
- Exactly 2 players (Player 1: Red tokens, Player 2: Green tokens on opposite corners).
- Private room membership required.

## 3. Initial Setup
- 52-cell outer track with designated Safe Cells (Stars at positions 1, 9, 14, 22, 27, 35, 40, 48).
- Player 1 starts at Red Entry (Index 1), Home Path begins at cell 51, leading to Home (Cell 57).
- Player 2 starts at Green Entry (Index 27), Home Path begins at cell 25, leading to Home (Cell 57).
- Both players start with 4 tokens in their respective Yards.
- Starting player determined randomly or room host.

## 4. Complete Rules & Turn Sequence
1. **Roll Phase**: The active player clicks "Roll Dice". The server rolls a cryptographically secure random integer between 1 and 6.
2. **Action Phase**:
   - Rolling a 6 allows unlocking a token from Yard to Entry cell (costs the 6), OR moving an active token 6 steps.
   - Any roll (1-5) requires advancing an active token by the rolled step count.
   - If no legal moves exist (e.g. no active tokens and roll is not 6), turn passes immediately.
   - If the player rolls a 6, they receive a bonus roll (capped at 2 consecutive sixes to prevent turns hogging; a 3rd six forfeits turn).
3. **Capture**: If an active token lands on a non-safe cell occupied by an opponent's token, the opponent's token is captured and sent back to Yard. Capturing player receives a bonus roll.
4. **Safe Cells**: Tokens residing on Safe Cells cannot be captured. Multiple tokens can coexist peacefully on safe cells.
5. **Home Entry**: Tokens must reach exact home position (cell index 57). Overshooting is invalid.

## 5. Scoring & Win Conditions
- First player to land all 4 tokens in Home wins the match.
- Win points: +100 for winner, +10 per token advanced home for runner-up.

## 6. Draw Conditions & Penalties
- No draws in standard play.
- 30-second turn timer. Failing to act auto-rolls or passes turn. Three consecutive timeouts forfeit the game.

## 7. Reconnection Behaviour
- Server retains exact token positions (`[t0, t1, t2, t3]` for each player), last dice roll, and active turn.
- Client reconnects, receives `game:sync` and resumes immediately.

## 8. Backend Game-State Structure
```typescript
interface LudoState extends BaseGameState {
  gameType: 'ludo';
  player1: { id: string; color: 'red'; tokens: number[] }; // -1=yard, 0..51=track, 52..56=home-stretch, 57=home
  player2: { id: string; color: 'green'; tokens: number[] };
  currentDice: number | null;
  consecutiveSixes: number;
  hasRolled: boolean;
  legalMoves: number[]; // token indices that can legally move
}
```

## 9. Socket.IO Events
- Client -> Server: `ludo:roll`, `ludo:move_token { tokenIndex: number }`
- Server -> Client: `ludo:dice_rolled { roll: number, legalMoves: number[] }`, `ludo:token_moved { playerId, tokenIndex, newPos, capturedToken? }`, `game:over`

## 10. Test Scenarios
1. Unlocking token with a 6.
2. Capture mechanics on normal cell vs safe cell immunity.
3. Bonus roll on 6 and bonus roll on capture.
4. Exact home roll requirement.
