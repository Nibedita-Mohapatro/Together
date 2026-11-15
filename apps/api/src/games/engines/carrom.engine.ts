import { Injectable } from '@nestjs/common';
import { IGameEngine, GameAction, ActionResult, BaseGameState } from '@together/shared';

export interface CarromCoin {
  id: number;
  type: 'white' | 'black' | 'queen';
  x: number;
  y: number;
  isPocketed: boolean;
}

export interface CarromState extends BaseGameState {
  gameType: 'carrom';
  player1Id: string;
  player2Id: string;
  coins: CarromCoin[];
  scores: { player1: number; player2: number };
  boardNumber: number;
  queenPocketedBy: string | null;
  queenCovered: boolean;
  waitingForCover: boolean;
  lastFoul?: string;
  lastActionMessage?: string;
}

interface PhysicsDisc {
  id: number;
  type: 'white' | 'black' | 'queen' | 'striker';
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  mass: number;
  isPocketed: boolean;
}

@Injectable()
export class CarromEngine implements IGameEngine<CarromState> {
  readonly gameType = 'carrom';

  private static readonly BOARD_SIZE = 500;
  private static readonly POCKET_RADIUS = 24;
  private static readonly STRIKER_RADIUS = 16;
  private static readonly COIN_RADIUS = 12;

  private static readonly POCKETS = [
    { x: 30, y: 30 },
    { x: 470, y: 30 },
    { x: 30, y: 470 },
    { x: 470, y: 470 },
  ];

  initializeGame(player1Id: string, player2Id: string): CarromState {
    const coins = this.setupCoins();
    return {
      gameType: 'carrom',
      sessionId: '',
      currentTurnPlayerId: player1Id,
      status: 'in_progress',
      winnerPlayerId: null,
      moveCount: 0,
      updatedAt: new Date().toISOString(),
      player1Id,
      player2Id,
      coins,
      scores: { player1: 0, player2: 0 },
      boardNumber: 1,
      queenPocketedBy: null,
      queenCovered: false,
      waitingForCover: false,
      lastActionMessage: 'Board 1 started. Player 1 (White) to strike.',
    };
  }

  private setupCoins(): CarromCoin[] {
    const coins: CarromCoin[] = [];
    // Red Queen in exact center
    coins.push({ id: 0, type: 'queen', x: 250, y: 250, isPocketed: false });

    // Inner circle (radius 32): 3 White, 3 Black alternating
    let id = 1;
    for (let i = 0; i < 6; i++) {
      const angle = (i * 60 * Math.PI) / 180;
      const type = i % 2 === 0 ? 'white' : 'black';
      coins.push({
        id: id++,
        type,
        x: 250 + Math.cos(angle) * 32,
        y: 250 + Math.sin(angle) * 32,
        isPocketed: false,
      });
    }

    // Outer circle (radius 64): 6 White, 6 Black alternating
    for (let i = 0; i < 12; i++) {
      const angle = (i * 30 * Math.PI) / 180;
      const type = i % 2 === 0 ? 'black' : 'white';
      coins.push({
        id: id++,
        type,
        x: 250 + Math.cos(angle) * 64,
        y: 250 + Math.sin(angle) * 64,
        isPocketed: false,
      });
    }

    return coins;
  }

  validateAction(state: CarromState, action: GameAction): { valid: boolean; reason?: string } {
    if (state.status !== 'in_progress') return { valid: false, reason: 'Game not active' };
    if (action.playerId !== state.currentTurnPlayerId) return { valid: false, reason: 'Not your turn' };

    if (action.actionType === 'STRIKE') {
      const { baselineX, angleDegrees, power } = action.payload as {
        baselineX: number;
        angleDegrees: number;
        power: number;
      };

      if (typeof baselineX !== 'number' || baselineX < 100 || baselineX > 400) {
        return { valid: false, reason: 'Striker baseline position must be between 100 and 400' };
      }
      if (typeof angleDegrees !== 'number') {
        return { valid: false, reason: 'Invalid aim angle' };
      }
      if (typeof power !== 'number' || power < 10 || power > 100) {
        return { valid: false, reason: 'Shot power must be between 10 and 100%' };
      }

      return { valid: true };
    }

    return { valid: false, reason: 'Unknown action type' };
  }

  applyAction(state: CarromState, action: GameAction): ActionResult<CarromState> {
    const isPlayer1 = action.playerId === state.player1Id;
    const myCoinType = isPlayer1 ? 'white' : 'black';
    const nextPlayerId = isPlayer1 ? state.player2Id : state.player1Id;

    const { baselineX, angleDegrees, power } = action.payload as {
      baselineX: number;
      angleDegrees: number;
      power: number;
    };

    // Baseline placement: Player 1 shoots from bottom (y=410), Player 2 from top (y=90)
    const strikerY = isPlayer1 ? 410 : 90;
    // Calculate initial velocity vector
    const speed = (power / 100) * 18.0; // max initial velocity
    const rad = (angleDegrees * Math.PI) / 180;
    // If shooting from bottom, vy is negative (upwards); from top, vy is positive (downwards)
    const baseVx = Math.cos(rad) * speed;
    const baseVy = isPlayer1 ? -Math.sin(rad) * speed : Math.sin(rad) * speed;

    // Build physics simulation world
    const discs: PhysicsDisc[] = state.coins
      .filter((c) => !c.isPocketed)
      .map((c) => ({
        id: c.id,
        type: c.type,
        x: c.x,
        y: c.y,
        vx: 0,
        vy: 0,
        radius: CarromEngine.COIN_RADIUS,
        mass: 1.0,
        isPocketed: false,
      }));

    // Add Striker
    const striker: PhysicsDisc = {
      id: 999,
      type: 'striker',
      x: baselineX,
      y: strikerY,
      vx: baseVx,
      vy: baseVy,
      radius: CarromEngine.STRIKER_RADIUS,
      mass: 3.2,
      isPocketed: false,
    };
    discs.push(striker);

    // Run 2D Physics Step Simulation (dt = 0.02s, up to 250 steps)
    const dt = 0.02;
    const newlyPocketedIds: number[] = [];
    let strikerFoul = false;

    for (let step = 0; step < 250; step++) {
      let anyMoving = false;

      // 1. Move discs and apply friction
      for (const d of discs) {
        if (d.isPocketed) continue;

        d.x += d.vx * dt * 50;
        d.y += d.vy * dt * 50;

        // Friction deceleration
        d.vx *= 0.982;
        d.vy *= 0.982;

        if (Math.abs(d.vx) > 0.05 || Math.abs(d.vy) > 0.05) {
          anyMoving = true;
        } else {
          d.vx = 0;
          d.vy = 0;
        }

        // Pocket Detection
        for (const p of CarromEngine.POCKETS) {
          const dx = d.x - p.x;
          const dy = d.y - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < CarromEngine.POCKET_RADIUS + d.radius * 0.5) {
            d.isPocketed = true;
            d.vx = 0;
            d.vy = 0;
            if (d.type === 'striker') {
              strikerFoul = true;
            } else {
              newlyPocketedIds.push(d.id);
            }
            break;
          }
        }

        // Cushion Rebounds
        if (!d.isPocketed) {
          const minBound = 30 + d.radius;
          const maxBound = 470 - d.radius;

          if (d.x < minBound) {
            d.x = minBound;
            d.vx = -d.vx * 0.82;
          } else if (d.x > maxBound) {
            d.x = maxBound;
            d.vx = -d.vx * 0.82;
          }

          if (d.y < minBound) {
            d.y = minBound;
            d.vy = -d.vy * 0.82;
          } else if (d.y > maxBound) {
            d.y = maxBound;
            d.vy = -d.vy * 0.82;
          }
        }
      }

      // 2. Disc-to-disc elastic collisions with momentum transfer
      for (let i = 0; i < discs.length; i++) {
        const d1 = discs[i];
        if (d1.isPocketed) continue;

        for (let j = i + 1; j < discs.length; j++) {
          const d2 = discs[j];
          if (d2.isPocketed) continue;

          const dx = d2.x - d1.x;
          const dy = d2.y - d1.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const minDist = d1.radius + d2.radius;

          if (dist < minDist && dist > 0.001) {
            // Normal collision vector
            const nx = dx / dist;
            const ny = dy / dist;

            // Resolve overlap
            const overlap = (minDist - dist) * 0.5;
            d1.x -= nx * overlap;
            d1.y -= ny * overlap;
            d2.x += nx * overlap;
            d2.y += ny * overlap;

            // Momentum transfer
            const relVx = d2.vx - d1.vx;
            const relVy = d2.vy - d1.vy;
            const velAlongNormal = relVx * nx + relVy * ny;

            if (velAlongNormal < 0) {
              const restitution = 0.88;
              const impulse = (-(1 + restitution) * velAlongNormal) / (1 / d1.mass + 1 / d2.mass);
              d1.vx -= (impulse / d1.mass) * nx;
              d1.vy -= (impulse / d1.mass) * ny;
              d2.vx += (impulse / d2.mass) * nx;
              d2.vy += (impulse / d2.mass) * ny;
              anyMoving = true;
            }
          }
        }
      }

      if (!anyMoving && step > 10) break;
    }

    // Process Shot Outcome
    const updatedCoins = state.coins.map((c) => {
      const sim = discs.find((d) => d.id === c.id);
      if (sim) {
        return {
          ...c,
          x: Math.round(sim.x * 10) / 10,
          y: Math.round(sim.y * 10) / 10,
          isPocketed: c.isPocketed || sim.isPocketed,
        };
      }
      return c;
    });

    const myCoinsPocketedBefore = state.coins.filter((c) => c.type === myCoinType && c.isPocketed).length;
    const myNewPockets = updatedCoins.filter((c) => c.type === myCoinType && c.isPocketed && newlyPocketedIds.includes(c.id));
    const oppNewPockets = updatedCoins.filter((c) => c.type !== myCoinType && c.type !== 'queen' && c.isPocketed && newlyPocketedIds.includes(c.id));
    const queenNewlyPocketed = newlyPocketedIds.includes(0);

    let waitingForCover = state.waitingForCover;
    let queenCovered = state.queenCovered;
    let queenPocketedBy = state.queenPocketedBy;
    let returnQueenToCenter = false;
    let foulMsg = '';

    // Handle Queen rules
    if (queenNewlyPocketed) {
      // Must have pocketed at least 1 own coin to be eligible for Queen
      const isEligibleForQueen = myCoinsPocketedBefore > 0 || myNewPockets.length > 0;
      if (isEligibleForQueen) {
        queenPocketedBy = action.playerId;
        // Check if covered in same stroke (pocketed own coin in same stroke)
        if (myNewPockets.length > 0) {
          queenCovered = true;
          waitingForCover = false;
        } else {
          waitingForCover = true;
        }
      } else {
        // Not eligible: Queen returns to center
        returnQueenToCenter = true;
      }
    } else if (waitingForCover && queenPocketedBy === action.playerId) {
      // Cover stroke: player must pocket own coin to cover
      if (myNewPockets.length > 0) {
        queenCovered = true;
        waitingForCover = false;
      } else {
        // Failed cover: return Queen to center
        returnQueenToCenter = true;
        waitingForCover = false;
        queenPocketedBy = null;
      }
    }

    if (returnQueenToCenter) {
      const q = updatedCoins.find((c) => c.id === 0);
      if (q) {
        q.isPocketed = false;
        q.x = 250;
        q.y = 250;
      }
    }

    // Handle Striker Foul (penalty: return 1 own coin from pocketed back to center)
    if (strikerFoul) {
      foulMsg = 'Foul! Striker was pocketed.';
      const myPocketedCoin = updatedCoins.find((c) => c.type === myCoinType && c.isPocketed);
      if (myPocketedCoin) {
        myPocketedCoin.isPocketed = false;
        myPocketedCoin.x = 250;
        myPocketedCoin.y = 240;
        foulMsg += ' 1 penalty coin returned to board.';
      }
    }

    // Determine Turn Continuity
    // Turn continues if player legally pocketed an own coin (or Queen if covered) without a striker foul
    const turnContinues = !strikerFoul && (myNewPockets.length > 0 || (queenNewlyPocketed && queenCovered));

    // Check Board Completion
    const remainingWhite = updatedCoins.filter((c) => c.type === 'white' && !c.isPocketed).length;
    const remainingBlack = updatedCoins.filter((c) => c.type === 'black' && !c.isPocketed).length;
    const boardFinished = remainingWhite === 0 || remainingBlack === 0;

    let newScores = { ...state.scores };
    let isMatchOver = false;
    let matchWinnerId: string | null = null;

    if (boardFinished) {
      const boardWinnerIsP1 = remainingWhite === 0;
      const winnerId = boardWinnerIsP1 ? state.player1Id : state.player2Id;
      const opponentRemainingCoins = boardWinnerIsP1 ? remainingBlack : remainingWhite;

      // Scoring: 1 point per remaining opponent coin
      let boardPoints = opponentRemainingCoins;
      // Covered Queen: 3 bonus points (unless winner's score is >= 22 points)
      const winnerCurrentScore = boardWinnerIsP1 ? state.scores.player1 : state.scores.player2;
      if (queenCovered && queenPocketedBy === winnerId && winnerCurrentScore < 22) {
        boardPoints += 3;
      }

      newScores = {
        player1: state.scores.player1 + (boardWinnerIsP1 ? boardPoints : 0),
        player2: state.scores.player2 + (!boardWinnerIsP1 ? boardPoints : 0),
      };

      // Match target: 25 points or 8 boards
      const maxScore = Math.max(newScores.player1, newScores.player2);
      if (maxScore >= 25 || state.boardNumber >= 8) {
        isMatchOver = true;
        matchWinnerId = newScores.player1 > newScores.player2 ? state.player1Id : state.player2Id;
      }
    }

    let narrative = `Shot completed. (P1: ${newScores.player1} pts, P2: ${newScores.player2} pts).`;
    if (foulMsg) narrative = foulMsg;
    else if (myNewPockets.length > 0) narrative = `Pocketed ${myNewPockets.length} coin(s)! Turn continues.`;
    else if (queenNewlyPocketed && queenCovered) narrative = `Pocketed & Covered Queen! (+3 bonus pts if board won).`;

    const newState: CarromState = {
      ...state,
      coins: updatedCoins,
      scores: newScores,
      queenCovered,
      waitingForCover,
      queenPocketedBy,
      status: isMatchOver ? 'completed' : 'in_progress',
      winnerPlayerId: matchWinnerId,
      currentTurnPlayerId: isMatchOver ? undefined : turnContinues ? action.playerId : nextPlayerId,
      moveCount: state.moveCount + 1,
      lastFoul: strikerFoul ? 'Striker Pocketed' : undefined,
      lastActionMessage: narrative,
      updatedAt: new Date().toISOString(),
    };

    return {
      success: true,
      newState,
      isGameOver: isMatchOver,
      winnerId: matchWinnerId,
    };
  }
}
