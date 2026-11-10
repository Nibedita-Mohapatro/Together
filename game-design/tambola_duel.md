# Game Design Specification: Tambola Duel 1v1

## 1. Game Objective
Compete against your partner on synchronized Tambola tickets, claiming winning patterns (Early Five, Lines, and Full House) before your opponent.

## 2. Player Requirements
- Strictly 2 players.
- Each player receives an authentic, randomly generated 3x9 Tambola ticket (15 numbers per ticket, numbers 1-90).

## 3. Initial Setup
- Both tickets are generated using standard Housie ticket rules:
  - 3 rows, 9 columns.
  - Exactly 5 numbers per row (15 numbers total).
  - Columns contain numbers by tens (Col 1: 1-9, Col 2: 10-19 ... Col 9: 80-90).
- The server maintains the master caller sequence: numbers 1 to 90 shuffled in random order.
- The server calls a new number every 5 seconds (or at player-controlled pace).

## 4. Complete Rules & Turn Sequence
1. **Calling**: Server announces current number $N \in [1..90]$ and broadcasts it to both players.
2. **Marking (Daubing)**: Players tap called numbers on their ticket to mark them.
3. **Claims Available**:
   - **Early Five (Jaldi 5)**: First player to mark any 5 valid numbers on their ticket (20 pts).
   - **Top Line**: All 5 numbers in the top row marked (25 pts).
   - **Middle Line**: All 5 numbers in the middle row marked (25 pts).
   - **Bottom Line**: All 5 numbers in the bottom row marked (25 pts).
   - **Full House**: All 15 numbers on the ticket marked (50 pts).
4. **Server Claim Validation**: When a player clicks "Claim [Pattern]", the backend strictly verifies:
   - Are all claimed numbers actually present on their ticket?
   - Have all claimed numbers been officially called by the server?
   - Has the pattern already been awarded?
   - If invalid claim (Bogus): 10 point penalty and 5-second claim freeze.

## 5. Winning Conditions & Scoring
- Game completes when Full House is claimed (or all numbers called).
- The player with the highest total points from verified claims wins the duel.

## 6. Draw Conditions
- Equal points if different claims offset evenly.

## 7. Reconnection Behaviour
- Server retains called numbers history, ticket grids, and claimed milestones. On reconnect, the full called history is delivered.

## 8. Backend Game-State Structure
```typescript
interface TambolaTicket { numbers: (number | null)[][]; marked: boolean[][] }
interface TambolaState extends BaseGameState {
  gameType: 'tambola_duel';
  calledNumbers: number[];
  currentNumber: number | null;
  player1Ticket: TambolaTicket;
  player2Ticket: TambolaTicket;
  claims: {
    earlyFive?: { claimedBy: string; points: number };
    topLine?: { claimedBy: string; points: number };
    middleLine?: { claimedBy: string; points: number };
    bottomLine?: { claimedBy: string; points: number };
    fullHouse?: { claimedBy: string; points: number };
  };
  scores: { player1: number; player2: number };
}
```

## 9. Socket.IO Events
- Server -> Client: `tambola:number_called { number: number, callIndex: number }`
- Client -> Server: `tambola:mark_number { row: number, col: number }`, `tambola:claim_pattern { pattern: string }`
- Server -> Client: `tambola:claim_result { pattern, success: boolean, claimantId, points, error? }`, `game:over`

## 10. Test Scenarios
1. Valid Early Five claim after exactly 5 verified called numbers.
2. Bogus claim rejection with penalty points.
3. Full House claim ending the session.
