import { Injectable } from '@nestjs/common';
import { IGameEngine, GameAction, ActionResult, BaseGameState } from '@together/shared';

export interface TambolaTicket {
  numbers: (number | null)[][]; // 3 rows x 9 columns (15 numbers total, 5 per row)
  marked: boolean[][];
}

export interface TambolaState extends BaseGameState {
  gameType: 'tambola_duel';
  player1Id: string;
  player2Id: string;
  fullSequence: number[]; // Permutation of 1..90
  calledNumbers: number[];
  currentNumber: number | null;
  callSequenceIndex: number;
  player1Ticket: TambolaTicket;
  player2Ticket: TambolaTicket;
  player1CompletedAtCallIndex?: number;
  player2CompletedAtCallIndex?: number;
  isDraw?: boolean;
  lastActionMessage?: string;
}

@Injectable()
export class TambolaEngine implements IGameEngine<TambolaState> {
  readonly gameType = 'tambola_duel';

  /**
   * Generates a valid authentic 3x9 Tambola ticket:
   * - 3 rows, 9 columns
   * - Exactly 5 numbers per row (15 numbers total)
   * - Column bounds: col 0: 1-9, col 1: 10-19, ..., col 8: 80-90
   * - Numbers in each column are sorted in strictly ascending order
   */
  private generateTicket(): TambolaTicket {
    const ticket: (number | null)[][] = [
      Array(9).fill(null),
      Array(9).fill(null),
      Array(9).fill(null),
    ];
    const marked: boolean[][] = [
      Array(9).fill(false),
      Array(9).fill(false),
      Array(9).fill(false),
    ];

    // Distribute 15 numbers: 5 per row across the 9 columns
    // Ensure each row has exactly 5 numbers
    const rowCols: number[][] = [];
    for (let r = 0; r < 3; r++) {
      const allCols = [0, 1, 2, 3, 4, 5, 6, 7, 8].sort(() => Math.random() - 0.5);
      rowCols.push(allCols.slice(0, 5).sort((a, b) => a - b));
    }

    // Generate unique random numbers within each column range and sort ascending
    for (let c = 0; c < 9; c++) {
      const min = c === 0 ? 1 : c * 10;
      const max = c === 8 ? 90 : c * 10 + 9;
      const rowsWithNumber = [0, 1, 2].filter((r) => rowCols[r].includes(c));

      if (rowsWithNumber.length > 0) {
        // Pick distinct numbers from [min, max]
        const available: number[] = [];
        for (let n = min; n <= max; n++) available.push(n);
        available.sort(() => Math.random() - 0.5);
        const picked = available.slice(0, rowsWithNumber.length).sort((a, b) => a - b);

        rowsWithNumber.forEach((r, idx) => {
          ticket[r][c] = picked[idx];
        });
      }
    }

    return { numbers: ticket, marked };
  }

  initializeGame(player1Id: string, player2Id: string): TambolaState {
    const fullSequence = Array.from({ length: 90 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const initialCall = fullSequence[0];

    return {
      gameType: 'tambola_duel',
      sessionId: '',
      currentTurnPlayerId: player1Id,
      status: 'in_progress',
      winnerPlayerId: null,
      moveCount: 0,
      updatedAt: new Date().toISOString(),
      player1Id,
      player2Id,
      fullSequence,
      calledNumbers: [initialCall],
      currentNumber: initialCall,
      callSequenceIndex: 0,
      player1Ticket: this.generateTicket(),
      player2Ticket: this.generateTicket(),
      lastActionMessage: `Game started. Server announced ball: ${initialCall}.`,
    };
  }

  validateAction(state: TambolaState, action: GameAction): { valid: boolean; reason?: string } {
    if (state.status !== 'in_progress') return { valid: false, reason: 'Game not active' };

    if (action.actionType === 'CALL_NEXT_NUMBER') {
      if (state.calledNumbers.length >= 90) return { valid: false, reason: 'All 90 numbers have been announced' };
      return { valid: true };
    }

    if (action.actionType === 'MARK_NUMBER') {
      const { row, col } = action.payload as { row: number; col: number };
      if (row < 0 || row > 2 || col < 0 || col > 8) return { valid: false, reason: 'Out of ticket bounds' };

      const isPlayer1 = action.playerId === state.player1Id;
      const ticket = isPlayer1 ? state.player1Ticket : state.player2Ticket;
      const num = ticket.numbers[row]?.[col];

      if (num === null || num === undefined) return { valid: false, reason: 'Selected cell is blank' };
      if (ticket.marked[row][col]) return { valid: false, reason: 'Number is already marked' };
      if (!state.calledNumbers.includes(num)) {
        return { valid: false, reason: `Number ${num} has not been announced by the server yet` };
      }

      return { valid: true };
    }

    if (action.actionType === 'CLAIM') {
      const { pattern } = action.payload as { pattern: string };
      if (pattern !== 'fullHouse') {
        return { valid: false, reason: 'Full House is the sole winning condition in Together ♡' };
      }
      return { valid: true };
    }

    return { valid: false, reason: 'Unknown action type' };
  }

  applyAction(state: TambolaState, action: GameAction): ActionResult<TambolaState> {
    const isPlayer1 = action.playerId === state.player1Id;

    if (action.actionType === 'CALL_NEXT_NUMBER') {
      const nextIdx = state.callSequenceIndex + 1;
      if (nextIdx >= state.fullSequence.length) {
        return { success: true, newState: state };
      }

      const nextNum = state.fullSequence[nextIdx];
      const newCalled = [...state.calledNumbers, nextNum];

      return {
        success: true,
        newState: {
          ...state,
          callSequenceIndex: nextIdx,
          currentNumber: nextNum,
          calledNumbers: newCalled,
          moveCount: state.moveCount + 1,
          lastActionMessage: `Server announced number: ${nextNum}.`,
          updatedAt: new Date().toISOString(),
        },
      };
    }

    if (action.actionType === 'MARK_NUMBER') {
      const { row, col } = action.payload as { row: number; col: number };
      const targetTicketKey = isPlayer1 ? 'player1Ticket' : 'player2Ticket';
      const ticket = state[targetTicketKey];
      const markedNum = ticket.numbers[row][col]!;

      const newMarked = ticket.marked.map((r, ri) =>
        r.map((c, ci) => (ri === row && ci === col ? true : c)),
      );

      // Check if this player completed all 15 numbers
      let completedCallIdx = isPlayer1
        ? state.player1CompletedAtCallIndex
        : state.player2CompletedAtCallIndex;

      let allNumbersMarked = true;
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 9; c++) {
          if (ticket.numbers[r][c] !== null && !newMarked[r][c]) {
            allNumbersMarked = false;
            break;
          }
        }
      }

      if (allNumbersMarked && completedCallIdx === undefined) {
        completedCallIdx = state.callSequenceIndex;
      }

      return {
        success: true,
        newState: {
          ...state,
          [targetTicketKey]: { ...ticket, marked: newMarked },
          [isPlayer1 ? 'player1CompletedAtCallIndex' : 'player2CompletedAtCallIndex']: completedCallIdx,
          moveCount: state.moveCount + 1,
          lastActionMessage: `Marked number ${markedNum} on ticket.`,
          updatedAt: new Date().toISOString(),
        },
      };
    }

    if (action.actionType === 'CLAIM') {
      const ticket = isPlayer1 ? state.player1Ticket : state.player2Ticket;
      const opponentTicket = isPlayer1 ? state.player2Ticket : state.player1Ticket;

      // Verify claimant has all 15 numbers marked and called
      let claimantFullHouse = true;
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 9; c++) {
          const num = ticket.numbers[r][c];
          if (num !== null) {
            if (!ticket.marked[r][c] || !state.calledNumbers.includes(num)) {
              claimantFullHouse = false;
              break;
            }
          }
        }
      }

      if (!claimantFullHouse) {
        return {
          success: false,
          errorMessage: 'Bogus Full House claim! All 15 ticket numbers must be announced and marked.',
        };
      }

      // Check if opponent also has all 15 numbers marked and announced
      let opponentFullHouse = true;
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 9; c++) {
          const num = opponentTicket.numbers[r][c];
          if (num !== null) {
            if (!opponentTicket.marked[r][c] || !state.calledNumbers.includes(num)) {
              opponentFullHouse = false;
              break;
            }
          }
        }
      }

      // Rule: Same-announced-number Full House results in a DRAW!
      const claimantCallIdx = isPlayer1
        ? state.player1CompletedAtCallIndex ?? state.callSequenceIndex
        : state.player2CompletedAtCallIndex ?? state.callSequenceIndex;

      const oppCallIdx = isPlayer1
        ? state.player2CompletedAtCallIndex
        : state.player1CompletedAtCallIndex;

      const isSameNumberDraw = opponentFullHouse && oppCallIdx === claimantCallIdx;

      let winnerId: string | null = null;
      let isDraw = false;

      if (isSameNumberDraw) {
        isDraw = true;
        winnerId = null;
      } else {
        winnerId = action.playerId;
      }

      const newState: TambolaState = {
        ...state,
        status: 'completed',
        isDraw,
        winnerPlayerId: winnerId,
        moveCount: state.moveCount + 1,
        lastActionMessage: isDraw
          ? 'Both players completed Full House on the same announced number! Match ended in a DRAW.'
          : `🎉 FULL HOUSE claimed successfully by ${isPlayer1 ? 'Player 1' : 'Player 2'}!`,
        updatedAt: new Date().toISOString(),
      };

      return {
        success: true,
        newState,
        isGameOver: true,
        winnerId,
      };
    }

    return { success: false, errorMessage: 'Invalid action' };
  }
}
