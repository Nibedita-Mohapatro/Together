import { Injectable } from '@nestjs/common';
import { IGameEngine, GameAction, ActionResult, BaseGameState } from '@together/shared';

export interface SequenceCell {
  card: string;
  occupiedBy: string | 'FREE' | null;
  partOfSequence?: boolean;
}

export interface SequenceState extends BaseGameState {
  gameType: 'sequence';
  board: SequenceCell[][]; // 10x10
  player1Id: string;
  player2Id: string;
  player1Hand: string[];
  player2Hand: string[];
  player1Sequences: number;
  player2Sequences: number;
}

@Injectable()
export class SequenceEngine implements IGameEngine<SequenceState> {
  readonly gameType = 'sequence';

  private static readonly DECK = [
    '2S','3S','4S','5S','6S','7S','8S','9S','10S','QS','KS','AS',
    '2C','3C','4C','5C','6C','7C','8C','9C','10C','QC','KC','AC',
    '2D','3D','4D','5D','6D','7D','8D','9D','10D','QD','KD','AD',
    '2H','3H','4H','5H','6H','7H','8H','9H','10H','QH','KH','AH',
    'JD_TWO_EYE', 'JC_TWO_EYE', 'JH_ONE_EYE', 'JS_ONE_EYE'
  ];

  initializeGame(player1Id: string, player2Id: string): SequenceState {
    // Generate standard 10x10 sequence board
    const board: SequenceCell[][] = [];
    const standardCardLayout = [
      ['FREE', '2S', '3S', '4S', '5S', '6S', '7S', '8S', '9S', 'FREE'],
      ['6C', '5C', '4C', '3C', '2C', 'AH', 'KH', 'QH', '10H', '10S'],
      ['7C', 'AS', '2D', '3D', '4D', '5D', '6D', '7D', '9H', 'QS'],
      ['8C', 'KS', '6C', '5C', '4C', '3C', '2C', '8D', '8H', 'KS'],
      ['9C', 'QS', '7C', '6H', '5H', '4H', 'AH', '9D', '7H', 'AS'],
      ['10C', '10S', '8C', '7H', '2H', '3H', 'KH', '10D', '6H', '2D'],
      ['QC', '9S', '9C', '8H', '9H', '10H', 'QH', 'QD', '5H', '3D'],
      ['KC', '8S', '10C', 'QC', 'KC', 'AC', 'AD', 'KD', '4H', '4D'],
      ['AC', '7S', '6S', '5S', '4S', '3S', '2S', '2H', '3H', '5D'],
      ['FREE', 'AD', 'KD', 'QD', '10D', '9D', '8D', '7D', '6D', 'FREE'],
    ];

    for (let r = 0; r < 10; r++) {
      const row: SequenceCell[] = [];
      for (let c = 0; c < 10; c++) {
        const card = standardCardLayout[r][c];
        row.push({
          card,
          occupiedBy: card === 'FREE' ? 'FREE' : null,
        });
      }
      board.push(row);
    }

    // Deal 5 cards each
    const shuffled = [...SequenceEngine.DECK, ...SequenceEngine.DECK].sort(() => Math.random() - 0.5);

    return {
      gameType: 'sequence',
      sessionId: '',
      currentTurnPlayerId: player1Id,
      status: 'in_progress',
      winnerPlayerId: null,
      moveCount: 0,
      updatedAt: new Date().toISOString(),
      board,
      player1Id,
      player2Id,
      player1Hand: shuffled.slice(0, 5),
      player2Hand: shuffled.slice(5, 10),
      player1Sequences: 0,
      player2Sequences: 0,
    };
  }

  validateAction(state: SequenceState, action: GameAction): { valid: boolean; reason?: string } {
    if (state.status !== 'in_progress') return { valid: false, reason: 'Game not active' };
    if (action.playerId !== state.currentTurnPlayerId) return { valid: false, reason: 'Not your turn' };

    const { row, col, card } = action.payload as { row: number; col: number; card: string };
    if (row < 0 || row > 9 || col < 0 || col > 9) return { valid: false, reason: 'Out of bounds' };

    const hand = action.playerId === state.player1Id ? state.player1Hand : state.player2Hand;
    if (!hand.includes(card)) return { valid: false, reason: 'Card not in your hand' };

    const cell = state.board[row][col];
    if (cell.card === 'FREE') return { valid: false, reason: 'Cannot place chip on corner' };

    // One-eyed jack removes opponent chip
    if (card.includes('ONE_EYE')) {
      if (!cell.occupiedBy || cell.occupiedBy === action.playerId || cell.occupiedBy === 'FREE') {
        return { valid: false, reason: 'One-Eyed Jack must target an opponent chip' };
      }
      return { valid: true };
    }

    // Two-eyed jack places anywhere empty
    if (card.includes('TWO_EYE')) {
      if (cell.occupiedBy !== null) return { valid: false, reason: 'Cell is already occupied' };
      return { valid: true };
    }

    // Standard card must match cell card and be empty
    if (cell.card !== card) return { valid: false, reason: 'Card does not match target board cell' };
    if (cell.occupiedBy !== null) return { valid: false, reason: 'Cell is already occupied' };

    return { valid: true };
  }

  applyAction(state: SequenceState, action: GameAction): ActionResult<SequenceState> {
    const { row, col, card } = action.payload as { row: number; col: number; card: string };
    const isPlayer1 = action.playerId === state.player1Id;
    const nextPlayerId = isPlayer1 ? state.player2Id : state.player1Id;

    const newBoard = state.board.map((r) => r.map((c) => ({ ...c })));
    const hand = isPlayer1 ? [...state.player1Hand] : [...state.player2Hand];

    // Remove used card from hand
    const cardIdx = hand.indexOf(card);
    if (cardIdx !== -1) hand.splice(cardIdx, 1);

    // Draw fresh replacement card
    const randomCard = SequenceEngine.DECK[Math.floor(Math.random() * SequenceEngine.DECK.length)];
    hand.push(randomCard);

    if (card.includes('ONE_EYE')) {
      newBoard[row][col].occupiedBy = null;
    } else {
      newBoard[row][col].occupiedBy = action.playerId;
    }

    // Count 5-in-a-row sequences for this player
    const sequences = this.countSequences(newBoard, action.playerId);
    const hasWon = sequences >= 2;

    const newState: SequenceState = {
      ...state,
      board: newBoard,
      [isPlayer1 ? 'player1Hand' : 'player2Hand']: hand,
      [isPlayer1 ? 'player1Sequences' : 'player2Sequences']: sequences,
      status: hasWon ? 'completed' : 'in_progress',
      winnerPlayerId: hasWon ? action.playerId : null,
      currentTurnPlayerId: hasWon ? undefined : nextPlayerId,
      moveCount: state.moveCount + 1,
      updatedAt: new Date().toISOString(),
    };

    return {
      success: true,
      newState,
      isGameOver: hasWon,
      winnerId: hasWon ? action.playerId : null,
    };
  }

  private countSequences(board: SequenceCell[][], playerId: string): number {
    let count = 0;
    const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];

    for (let r = 0; r < 10; r++) {
      for (let c = 0; c < 10; c++) {
        for (const [dr, dc] of dirs) {
          let matches = 0;
          for (let i = 0; i < 5; i++) {
            const nr = r + dr * i;
            const nc = c + dc * i;
            if (nr < 0 || nr >= 10 || nc < 0 || nc >= 10) break;
            const cell = board[nr][nc];
            if (cell.occupiedBy === playerId || cell.occupiedBy === 'FREE') {
              matches++;
            } else {
              break;
            }
          }
          if (matches === 5) count++;
        }
      }
    }
    return count;
  }
}
