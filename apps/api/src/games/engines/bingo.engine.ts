import { Injectable } from '@nestjs/common';
import { IGameEngine, GameAction, ActionResult, BaseGameState } from '@together/shared';

export interface BingoPendingCall {
  callerId: string;
  number: number;
  targetPlayerId: string;
}

export interface BingoState extends BaseGameState {
  gameType: 'bingo';
  player1Id: string;
  player2Id: string;
  player1Grid: number[][]; // 5x5
  player2Grid: number[][]; // 5x5
  player1Marks: boolean[][]; // 5x5 marked positions
  player2Marks: boolean[][]; // 5x5 marked positions
  player1Calls: number[]; // Numbers called by player 1 (max 25)
  player2Calls: number[]; // Numbers called by player 2 (max 25)
  pendingCall: BingoPendingCall | null;
  player1Lines: number; // 0..5 (only horizontal and vertical)
  player2Lines: number;
  phase: 'CALLING' | 'MARKING';
  lastActionMessage?: string;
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

  private emptyMarks(): boolean[][] {
    return Array.from({ length: 5 }, () => Array(5).fill(false));
  }

  initializeGame(player1Id: string, player2Id: string): BingoState {
    return {
      gameType: 'bingo',
      sessionId: '',
      currentTurnPlayerId: player1Id, // Player 1 starts as the caller
      status: 'in_progress',
      winnerPlayerId: null,
      moveCount: 0,
      updatedAt: new Date().toISOString(),
      player1Id,
      player2Id,
      player1Grid: this.generateShuffledGrid(),
      player2Grid: this.generateShuffledGrid(),
      player1Marks: this.emptyMarks(),
      player2Marks: this.emptyMarks(),
      player1Calls: [],
      player2Calls: [],
      pendingCall: null,
      player1Lines: 0,
      player2Lines: 0,
      phase: 'CALLING',
      lastActionMessage: 'Game started. Player 1 starts — choose a number from your card to call.',
    };
  }

  validateAction(state: BingoState, action: GameAction): { valid: boolean; reason?: string } {
    if (state.status !== 'in_progress') return { valid: false, reason: 'Game not active' };

    const isPlayer1 = action.playerId === state.player1Id;
    const isPlayer2 = action.playerId === state.player2Id;
    if (!isPlayer1 && !isPlayer2) return { valid: false, reason: 'Not an authorized player in this room' };

    // STEP 1: CALL_NUMBER
    if (action.actionType === 'CALL_NUMBER') {
      if (state.phase !== 'CALLING') {
        return { valid: false, reason: 'Waiting for partner to mark the pending called number' };
      }
      if (action.playerId !== state.currentTurnPlayerId) {
        return { valid: false, reason: 'Not your turn to call a number' };
      }

      const { number } = action.payload as { number: number };
      if (typeof number !== 'number' || number < 1 || number > 25) {
        return { valid: false, reason: 'Number must be between 1 and 25' };
      }

      // Check caller's own call history (must not have called this number before)
      const myCalls = isPlayer1 ? state.player1Calls : state.player2Calls;
      if (myCalls.includes(number)) {
        return { valid: false, reason: `You have already called number ${number}. Each number can be called at most once by you.` };
      }

      // Must exist on caller's grid
      const grid = isPlayer1 ? state.player1Grid : state.player2Grid;
      const exists = grid.some((row) => row.includes(number));
      if (!exists) {
        return { valid: false, reason: 'Number does not exist on your card' };
      }

      return { valid: true };
    }

    // STEP 2: MARK_NUMBER
    if (action.actionType === 'MARK_NUMBER') {
      if (state.phase !== 'MARKING' || !state.pendingCall) {
        return { valid: false, reason: 'No pending number call waiting to be marked' };
      }
      if (action.playerId !== state.pendingCall.targetPlayerId) {
        return { valid: false, reason: 'It is the opponent’s turn to mark the called number' };
      }

      const { row, col } = action.payload as { row: number; col: number };
      if (row < 0 || row > 4 || col < 0 || col > 4) {
        return { valid: false, reason: 'Out of bounds' };
      }

      const grid = isPlayer1 ? state.player1Grid : state.player2Grid;
      const marks = isPlayer1 ? state.player1Marks : state.player2Marks;

      if (marks[row][col]) {
        return { valid: false, reason: 'This cell is already marked' };
      }

      if (grid[row][col] !== state.pendingCall.number) {
        return {
          valid: false,
          reason: `Clicked ${grid[row][col]}, but partner called ${state.pendingCall.number}. You must mark the exact called number.`,
        };
      }

      return { valid: true };
    }

    return { valid: false, reason: 'Unknown action type' };
  }

  applyAction(state: BingoState, action: GameAction): ActionResult<BingoState> {
    const isPlayer1 = action.playerId === state.player1Id;
    const opponentId = isPlayer1 ? state.player2Id : state.player1Id;

    if (action.actionType === 'CALL_NUMBER') {
      const { number } = action.payload as { number: number };
      const myCallsKey = isPlayer1 ? 'player1Calls' : 'player2Calls';
      const updatedCalls = [...state[myCallsKey], number];

      const pendingCall: BingoPendingCall = {
        callerId: action.playerId,
        number,
        targetPlayerId: opponentId,
      };

      const newState: BingoState = {
        ...state,
        [myCallsKey]: updatedCalls,
        pendingCall,
        phase: 'MARKING',
        currentTurnPlayerId: opponentId, // Opponent must mark
        moveCount: state.moveCount + 1,
        lastActionMessage: `${isPlayer1 ? 'Player 1' : 'Player 2'} called ${number}. Waiting for partner to mark.`,
        updatedAt: new Date().toISOString(),
      };

      return {
        success: true,
        newState,
      };
    }

    if (action.actionType === 'MARK_NUMBER') {
      const { row, col } = action.payload as { row: number; col: number };
      const myMarksKey = isPlayer1 ? 'player1Marks' : 'player2Marks';
      const myGrid = isPlayer1 ? state.player1Grid : state.player2Grid;
      const markedNumber = myGrid[row][col];

      const updatedMarks = state[myMarksKey].map((r, ri) =>
        r.map((c, ci) => (ri === row && ci === col ? true : c)),
      );

      // Calculate ONLY horizontal and vertical lines (Diagonals do NOT count!)
      const completedLines = this.calculateLines(updatedMarks);
      const isWinner = completedLines >= 5;

      const myLinesKey = isPlayer1 ? 'player1Lines' : 'player2Lines';

      const newState: BingoState = {
        ...state,
        [myMarksKey]: updatedMarks,
        [myLinesKey]: completedLines,
        pendingCall: null,
        phase: 'CALLING',
        // The player who just finished marking now becomes the caller!
        currentTurnPlayerId: isWinner ? undefined : action.playerId,
        status: isWinner ? 'completed' : 'in_progress',
        winnerPlayerId: isWinner ? action.playerId : null,
        moveCount: state.moveCount + 1,
        lastActionMessage: isWinner
          ? `🎉 B-I-N-G-O! ${isPlayer1 ? 'Player 1' : 'Player 2'} completed 5 lines and won the duel!`
          : `Marked ${markedNumber}. (Lines: ${completedLines}/5). Your turn to call a number!`,
        updatedAt: new Date().toISOString(),
      };

      return {
        success: true,
        newState,
        isGameOver: isWinner,
        winnerId: isWinner ? action.playerId : null,
      };
    }

    return { success: false, errorMessage: 'Invalid action' };
  }

  /**
   * Calculates distinct lines on a 5x5 grid:
   * - 5 horizontal rows
   * - 5 vertical columns
   * - DIAGONAL LINES DO NOT COUNT (Strict Together ♡ rule)
   */
  private calculateLines(marks: boolean[][]): number {
    let lines = 0;

    // Check 5 horizontal rows
    for (let r = 0; r < 5; r++) {
      if (marks[r].every(Boolean)) lines++;
    }

    // Check 5 vertical columns
    for (let c = 0; c < 5; c++) {
      let colMarked = true;
      for (let r = 0; r < 5; r++) {
        if (!marks[r][c]) {
          colMarked = false;
          break;
        }
      }
      if (colMarked) lines++;
    }

    return lines;
  }
}
