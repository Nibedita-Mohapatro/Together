import { Injectable } from '@nestjs/common';
import { IGameEngine, GameAction, ActionResult, BaseGameState } from '@together/shared';

export interface TambolaTicket {
  numbers: (number | null)[][]; // 3x9
  marked: boolean[][];
}

export interface TambolaState extends BaseGameState {
  gameType: 'tambola_duel';
  player1Id: string;
  player2Id: string;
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

@Injectable()
export class TambolaEngine implements IGameEngine<TambolaState> {
  readonly gameType = 'tambola_duel';

  private generateTicket(): TambolaTicket {
    const numbers: (number | null)[][] = [
      Array(9).fill(null),
      Array(9).fill(null),
      Array(9).fill(null),
    ];
    const marked: boolean[][] = [
      Array(9).fill(false),
      Array(9).fill(false),
      Array(9).fill(false),
    ];

    // Pick 5 random columns per row
    for (let r = 0; r < 3; r++) {
      const cols = [0, 1, 2, 3, 4, 5, 6, 7, 8].sort(() => Math.random() - 0.5).slice(0, 5);
      for (const c of cols) {
        const min = c === 0 ? 1 : c * 10;
        const max = c === 8 ? 90 : c * 10 + 9;
        numbers[r][c] = Math.floor(Math.random() * (max - min + 1)) + min;
      }
    }
    return { numbers, marked };
  }

  initializeGame(player1Id: string, player2Id: string): TambolaState {
    const allNumbers = Array.from({ length: 90 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);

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
      calledNumbers: [allNumbers[0]],
      currentNumber: allNumbers[0],
      player1Ticket: this.generateTicket(),
      player2Ticket: this.generateTicket(),
      claims: {},
      scores: { player1: 0, player2: 0 },
    };
  }

  validateAction(state: TambolaState, action: GameAction): { valid: boolean; reason?: string } {
    if (state.status !== 'in_progress') return { valid: false, reason: 'Game not active' };

    if (action.actionType === 'CALL_NEXT_NUMBER') {
      if (state.calledNumbers.length >= 90) return { valid: false, reason: 'All numbers called' };
      return { valid: true };
    }

    if (action.actionType === 'MARK_NUMBER') {
      const { row, col } = action.payload as { row: number; col: number };
      const ticket = action.playerId === state.player1Id ? state.player1Ticket : state.player2Ticket;
      const num = ticket.numbers[row]?.[col];
      if (!num) return { valid: false, reason: 'Empty ticket slot' };
      if (!state.calledNumbers.includes(num)) return { valid: false, reason: 'Number has not been called yet' };
      return { valid: true };
    }

    if (action.actionType === 'CLAIM') {
      const { pattern } = action.payload as { pattern: string };
      if ((state.claims as any)[pattern]) return { valid: false, reason: 'Pattern already claimed' };
      return { valid: true };
    }

    return { valid: false, reason: 'Unknown action' };
  }

  applyAction(state: TambolaState, action: GameAction): ActionResult<TambolaState> {
    const isPlayer1 = action.playerId === state.player1Id;

    if (action.actionType === 'CALL_NEXT_NUMBER') {
      const remaining = Array.from({ length: 90 }, (_, i) => i + 1).filter(
        (n) => !state.calledNumbers.includes(n),
      );
      if (remaining.length === 0) {
        return { success: true, newState: state };
      }
      const nextNum = remaining[Math.floor(Math.random() * remaining.length)];
      return {
        success: true,
        newState: {
          ...state,
          calledNumbers: [...state.calledNumbers, nextNum],
          currentNumber: nextNum,
          moveCount: state.moveCount + 1,
          updatedAt: new Date().toISOString(),
        },
      };
    }

    if (action.actionType === 'MARK_NUMBER') {
      const { row, col } = action.payload as { row: number; col: number };
      const targetTicketKey = isPlayer1 ? 'player1Ticket' : 'player2Ticket';
      const ticket = state[targetTicketKey];

      const newMarked = ticket.marked.map((r, ri) =>
        r.map((c, ci) => (ri === row && ci === col ? true : c)),
      );

      return {
        success: true,
        newState: {
          ...state,
          [targetTicketKey]: { ...ticket, marked: newMarked },
          moveCount: state.moveCount + 1,
          updatedAt: new Date().toISOString(),
        },
      };
    }

    if (action.actionType === 'CLAIM') {
      const { pattern } = action.payload as { pattern: 'earlyFive' | 'topLine' | 'middleLine' | 'bottomLine' | 'fullHouse' };
      const ticket = isPlayer1 ? state.player1Ticket : state.player2Ticket;

      let validClaim = false;
      let points = 25;

      if (pattern === 'earlyFive') {
        const markedCount = ticket.marked.flat().filter(Boolean).length;
        validClaim = markedCount >= 5;
        points = 20;
      } else if (pattern === 'topLine') {
        validClaim = ticket.marked[0].filter((m, i) => ticket.numbers[0][i] !== null).every(Boolean);
      } else if (pattern === 'middleLine') {
        validClaim = ticket.marked[1].filter((m, i) => ticket.numbers[1][i] !== null).every(Boolean);
      } else if (pattern === 'bottomLine') {
        validClaim = ticket.marked[2].filter((m, i) => ticket.numbers[2][i] !== null).every(Boolean);
      } else if (pattern === 'fullHouse') {
        validClaim = ticket.marked.flat().filter((m, i) => ticket.numbers.flat()[i] !== null).every(Boolean);
        points = 50;
      }

      if (!validClaim) {
        return { success: false, errorMessage: 'Bogus claim: pattern conditions not yet met on your ticket' };
      }

      const updatedClaims = {
        ...state.claims,
        [pattern]: { claimedBy: action.playerId, points },
      };

      const newScores = {
        player1: state.scores.player1 + (isPlayer1 ? points : 0),
        player2: state.scores.player2 + (!isPlayer1 ? points : 0),
      };

      const isGameOver = pattern === 'fullHouse';
      const winnerId = isGameOver
        ? newScores.player1 > newScores.player2
          ? state.player1Id
          : state.player2Id
        : null;

      const newState: TambolaState = {
        ...state,
        claims: updatedClaims,
        scores: newScores,
        status: isGameOver ? 'completed' : 'in_progress',
        winnerPlayerId: winnerId,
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

    return { success: false, errorMessage: 'Invalid action' };
  }
}
