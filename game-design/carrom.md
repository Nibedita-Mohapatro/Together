# Game Design Specification: Cozy Carrom 1v1

## 1. Game Objective
Pocket all assigned carrom coins (White or Black) and successfully cover the Queen to achieve the highest points threshold (or clear the board first).

## 2. Player Requirements
- Exactly 2 players sitting on opposite baselines.
- Player 1: White coins (10 pts each).
- Player 2: Black coins (5 pts each).
- Red Queen: 25 pts.

## 3. Initial Setup
- Standard carrom square board with 4 corner pockets.
- 9 White coins, 9 Black coins, 1 Red Queen placed in center circle.
- Each player has their designated baseline with two end circles. Striker must touch both base lines or cover an end circle.

## 4. Complete Rules & Turn Sequence
1. **Striker Placement**: Active player positions striker along their baseline.
2. **Aim & Power**: Player selects angle vector $(dx, dy)$ and strike impulse power $(1..100)$.
3. **Simulation**: The backend physics / trajectory resolver computes collision impulses and determines pocket events.
4. **Pocketing Rules**:
   - Pocketing your own coin awards a continuous turn.
   - Pocketing an opponent's coin leaves it pocketed but gives points to the opponent and does not grant a bonus turn.
   - **Covering the Queen**: The Queen can be pocketed at any time after at least one of your own coins is pocketed. Once the Queen is pocketed, the player must pocket another one of their own coins on the very next shot (the "Cover"). If covered, the Queen is secured. If missed, the Queen returns to the center circle.
5. **Fouls**:
   - Pocketing the striker costs a penalty coin (one previously pocketed coin is returned to center) and ends the turn.
   - Striking backwards behind baseline is invalid.

## 5. Winning Conditions & Scoring
- First player to reach 25 points or clear all their coins with the Queen secured wins.

## 6. Draw Conditions
- Both players having equal points when board is exhausted (rare tiebreaker shot).

## 7. Reconnection Behaviour
- Server retains the 2D coordinates `(x, y, vx, vy)` of all coins on board and current score tally.

## 8. Backend Game-State Structure
```typescript
interface CarromCoin { id: number; type: 'white' | 'black' | 'queen'; x: number; y: number; isPocketed: boolean }
interface CarromState extends BaseGameState {
  gameType: 'carrom';
  coins: CarromCoin[];
  scores: { player1: number; player2: number };
  queenPocketedBy: string | null;
  queenCovered: boolean;
  fouls: { player1: number; player2: number };
}
```

## 9. Socket.IO Events
- Client -> Server: `carrom:shoot { baselineX: number, angleDegrees: number, power: number }`
- Server -> Client: `carrom:shot_result { updatedCoins: CarromCoin[], pocketedThisTurn: number[], nextTurnPlayerId: string, scores }`, `game:over`

## 10. Test Scenarios
1. Striking and pocketing own coin triggers turn continuation.
2. Queen pocketed followed by failed cover returns Queen to center.
3. Striker pocketed incurs 1 penalty coin deduction.
