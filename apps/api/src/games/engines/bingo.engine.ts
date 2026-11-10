import { Injectable } from '@nestjs/common';
import { IGameEngine, GameAction, ActionResult, BaseGameState } from '@together/shared';

export interface BingoState extends BaseGameState {
  gameType: 'bingo';
  player1Id: string;
  player2Id: string;
  player1Grid: number[][]; // 5x5
  player2Grid: number[][]; // 5x5
  markedNumbers: number[];
  player1Lines: number;
  player2Lines: number;
}

@Injectable()
export class BingoEngine implements IGameEngine<BingoState> {
  readonly gameType = 'bingo';

  private generateShuffledGrid(): number[][] {
    const nums = Array.from({ length: 25 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const grid: number[][] = [];
    for (let r = 0; r < 5; r++) {
      grid.push(nums.slice(r * 5, r * 5 + 5));
    }
    return grid;
  }

  initializeGame(player1Id: string, player2Id: string): BingoState {
    return {
      gameType: 'bingo',
      sessionId: '',
      currentTurnPlayerId: player1Id,
      status: 'in_progress',
      winnerPlayerId: null,
      moveCount: 0,
      updatedAt: new Date().toISOString(),
      player1Id,
      player2Id,
      player1Grid: this.generateShuffledGrid(),
      player2Grid: this.generateShuffledGrid(),
      markedNumbers: [],
      player1Lines: 0,
      player2Lines: 0,
    };
  }

  validateAction(state: BingoState, action: GameAction): { valid: boolean; reason?: string } {
    if (state.status !== 'in_progress') return { valid: false, reason: 'Game not active' };
    if (action.playerId !== state.currentTurnPlayerId) return { valid: false, reason: 'Not your turn' };

    const { number } = action.payload as { number: number };
    if (typeof number !== 'number' || number < 1 || number > 25) {
      return { valid: false, reason: 'Number must be between 1 and 25' };
    }
    if (state.markedNumbers.includes(number)) {
      return { valid: false, reason: 'Number has already been called' };
    }
    return { valid: true };
  }

  applyAction(state: BingoState, action: GameAction): ActionResult<BingoState> {
    const { number } = action.payload as { number: number };
    const nextPlayerId = action.playerId === state.player1Id ? state.player2Id : state.player1Id;

    const newMarked = [...state.markedNumbers, number];
    const p1Lines = this.calculateLines(state.player1Grid, newMarked);
    const p2Lines = this.calculateLines(state.player2Grid, newMarked);

    const p1Won = p1Lines >= 5;
    const p2Won = p2Lines >= 5;

    let isGameOver = false;
    let winnerId: string | null = null;

    if (p1Won || p2Won) {
      isGameOver = true;
      if (p1Won && p2Won) {
        winnerId = action.playerId; // Caller gets tiebreak advantage
      } else {
        winnerId = p1Won ? state.player1Id : state.player2Id;
      }
    }

    const newState: BingoState = {
      ...state,
      markedNumbers: newMarked,
      player1Lines: p1Lines,
      player2Lines: p2Lines,
      status: isGameOver ? 'completed' : 'in_progress',
      winnerPlayerId: winnerId,
      currentTurnPlayerId: isGameOver ? undefined : nextPlayerId,
      moveCount: state.moveCount + 1,
      updatedAt: new Date().toISOString(),
    };

    return {
      success: true,
      newState,
      isGameOver,
      winnerId,
    };
  }

  private calculateLines(grid: number[][], marked: number[]): number {
    let lines = 0;
    // Check rows
    for (let r = 0; r < 5; r++) {
      if (grid[r].every((n) => marked.includes(n))) lines++;
    }
    // Check columns
    for (let c = 0; c < 5; c++) {
      let colMarked = true;
      for (let r = 0; r < 5; r++) {
        if (!marked.includes(grid[r][c])) {
          colMarked = false;
          break;
        }
      }
      if (colMarked) lines++;
    }
    // Main diagonal
    let diag1 = true;
    for (let i = 0; i < 5; i++) {
      if (!marked.includes(grid[i][i])) diag1 = false;
    }
    if (diag1) lines++;

    // Anti diagonal
    let diag2 = true;
    for (let i = 0; i < 5; i++) {
      if (!marked.includes(grid[i][4 - i])) diag2 = false;
    }
    if (diag2) lines++;

    return lines;
  }
}
