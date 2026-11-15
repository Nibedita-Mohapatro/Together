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
  drawPile: string[];
  discardPile: string[];
  lastActionMessage?: string;
}

@Injectable()
export class SequenceEngine implements IGameEngine<SequenceState> {
  readonly gameType = 'sequence';

  // Standard 48 non-Jack cards
  private static readonly NON_JACK_CARDS = [
    '2S','3S','4S','5S','6S','7S','8S','9S','10S','QS','KS','AS',
    '2C','3C','4C','5C','6C','7C','8C','9C','10C','QC','KC','AC',
    '2D','3D','4D','5D','6D','7D','8D','9D','10D','QD','KD','AD',
    '2H','3H','4H','5H','6H','7H','8H','9H','10H','QH','KH','AH',
  ];

  // Two-eyed Jacks (wild placement): Diamonds and Clubs
  private static readonly TWO_EYED_JACKS = ['JD', 'JC'];
  // One-eyed Jacks (removal): Hearts and Spades
  private static readonly ONE_EYED_JACKS = ['JH', 'JS'];

  private buildFullDoubleDeck(): string[] {
    const singleDeck = [
      ...SequenceEngine.NON_JACK_CARDS,
      ...SequenceEngine.TWO_EYED_JACKS,
      ...SequenceEngine.ONE_EYED_JACKS,
    ];
    // 2 standard decks = 104 cards
    return [...singleDeck, ...singleDeck].sort(() => Math.random() - 0.5);
  }

  initializeGame(player1Id: string, player2Id: string): SequenceState {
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

    const board: SequenceCell[][] = [];
    for (let r = 0; r < 10; r++) {
      const row: SequenceCell[] = [];
      for (let c = 0; c < 10; c++) {
        const card = standardCardLayout[r][c];
        row.push({
          card,
          occupiedBy: card === 'FREE' ? 'FREE' : null,
          partOfSequence: false,
        });
      }
      board.push(row);
    }

    const shuffled = this.buildFullDoubleDeck();
    // Rule: Exactly seven cards per player
    const player1Hand = shuffled.slice(0, 7);
    const player2Hand = shuffled.slice(7, 14);
    const drawPile = shuffled.slice(14);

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
      player1Hand,
      player2Hand,
      player1Sequences: 0,
      player2Sequences: 0,
      drawPile,
      discardPile: [],
      lastActionMessage: 'Game started. 7 cards dealt to each player.',
    };
  }

  // Check if a non-Jack card is dead (both board spaces occupied)
  private isCardDead(board: SequenceCell[][], card: string): boolean {
    if (SequenceEngine.TWO_EYED_JACKS.includes(card) || SequenceEngine.ONE_EYED_JACKS.includes(card)) {
      return false;
    }
    const matchingCells: SequenceCell[] = [];
    for (let r = 0; r < 10; r++) {
      for (let c = 0; c < 10; c++) {
        if (board[r][c].card === card) {
          matchingCells.push(board[r][c]);
        }
      }
    }
    return matchingCells.length > 0 && matchingCells.every((cell) => cell.occupiedBy !== null);
  }

  validateAction(state: SequenceState, action: GameAction): { valid: boolean; reason?: string } {
    if (state.status !== 'in_progress') return { valid: false, reason: 'Game not active' };
    if (action.playerId !== state.currentTurnPlayerId) return { valid: false, reason: 'Not your turn' };

    const hand = action.playerId === state.player1Id ? state.player1Hand : state.player2Hand;

    if (action.actionType === 'DISCARD_DEAD_CARD') {
      const { card } = action.payload as { card: string };
      if (!hand.includes(card)) return { valid: false, reason: 'Card not in hand' };
      if (!this.isCardDead(state.board, card)) {
        return { valid: false, reason: 'Card is not dead; at least one position remains open on the board' };
      }
      return { valid: true };
    }

    if (action.actionType === 'PLAY_CARD') {
      const { row, col, card } = action.payload as { row: number; col: number; card: string };
      if (typeof row !== 'number' || typeof col !== 'number' || row < 0 || row > 9 || col < 0 || col > 9) {
        return { valid: false, reason: 'Out of bounds' };
      }
      if (!hand.includes(card)) return { valid: false, reason: 'Card not in your hand' };

      const cell = state.board[row][col];
      if (cell.card === 'FREE') return { valid: false, reason: 'Cannot place chip on corner space' };

      // One-eyed Jack: removes an opponent chip not part of a completed sequence
      if (SequenceEngine.ONE_EYED_JACKS.includes(card)) {
        if (!cell.occupiedBy || cell.occupiedBy === action.playerId || cell.occupiedBy === 'FREE') {
          return { valid: false, reason: 'One-Eyed Jack must target an opponent chip' };
        }
        if (cell.partOfSequence) {
          return { valid: false, reason: 'Cannot remove a chip belonging to a completed Sequence' };
        }
        return { valid: true };
      }

      // Two-eyed Jack: places on any empty non-corner position
      if (SequenceEngine.TWO_EYED_JACKS.includes(card)) {
        if (cell.occupiedBy !== null) return { valid: false, reason: 'Cell is already occupied' };
        return { valid: true };
      }

      // Standard non-Jack card: must match cell and be empty
      if (cell.card !== card) return { valid: false, reason: 'Card does not match target board cell' };
      if (cell.occupiedBy !== null) return { valid: false, reason: 'Cell is already occupied' };

      return { valid: true };
    }

    return { valid: false, reason: 'Unknown action type' };
  }

  applyAction(state: SequenceState, action: GameAction): ActionResult<SequenceState> {
    const isPlayer1 = action.playerId === state.player1Id;
    const nextPlayerId = isPlayer1 ? state.player2Id : state.player1Id;
    const hand = isPlayer1 ? [...state.player1Hand] : [...state.player2Hand];
    const drawPile = [...state.drawPile];
    const discardPile = [...state.discardPile];

    if (action.actionType === 'DISCARD_DEAD_CARD') {
      const { card } = action.payload as { card: string };
      const cardIdx = hand.indexOf(card);
      if (cardIdx !== -1) hand.splice(cardIdx, 1);
      discardPile.push(card);

      let replacementCard = '';
      if (drawPile.length > 0) {
        replacementCard = drawPile.shift()!;
        hand.push(replacementCard);
      }

      return {
        success: true,
        newState: {
          ...state,
          [isPlayer1 ? 'player1Hand' : 'player2Hand']: hand,
          drawPile,
          discardPile,
          lastActionMessage: `Discarded dead card ${card} and drew ${replacementCard || 'none'}. Continue your turn.`,
          updatedAt: new Date().toISOString(),
        },
      };
    }

    if (action.actionType === 'PLAY_CARD') {
      const { row, col, card } = action.payload as { row: number; col: number; card: string };
      const newBoard = state.board.map((r) => r.map((c) => ({ ...c })));

      // Remove card from hand and place in discard
      const cardIdx = hand.indexOf(card);
      if (cardIdx !== -1) hand.splice(cardIdx, 1);
      discardPile.push(card);

      // Draw replacement card from draw pile
      if (drawPile.length > 0) {
        hand.push(drawPile.shift()!);
      }

      // Execute chip placement or removal
      const isOneEyed = SequenceEngine.ONE_EYED_JACKS.includes(card);
      if (isOneEyed) {
        newBoard[row][col].occupiedBy = null;
        newBoard[row][col].partOfSequence = false;
      } else {
        newBoard[row][col].occupiedBy = action.playerId;
      }

      // Recalculate sequences and mark protected chips
      const { sequences: p1Seq, board: b1 } = this.detectAndProtectSequences(newBoard, state.player1Id);
      const { sequences: p2Seq, board: finalBoard } = this.detectAndProtectSequences(b1, state.player2Id);

      const mySequences = isPlayer1 ? p1Seq : p2Seq;
      const hasWon = mySequences >= 2;

      // Draw exhaustion check
      const isDraw = !hasWon && drawPile.length === 0 && hand.length === 0;

      const newState: SequenceState = {
        ...state,
        board: finalBoard,
        [isPlayer1 ? 'player1Hand' : 'player2Hand']: hand,
        player1Sequences: p1Seq,
        player2Sequences: p2Seq,
        drawPile,
        discardPile,
        status: hasWon || isDraw ? 'completed' : 'in_progress',
        winnerPlayerId: hasWon ? action.playerId : null,
        currentTurnPlayerId: hasWon || isDraw ? undefined : nextPlayerId,
        moveCount: state.moveCount + 1,
        lastActionMessage: isOneEyed
          ? `Removed partner chip with One-Eyed Jack (${card}).`
          : `Placed chip with card ${card}. (Sequences: ${mySequences}/2)`,
        updatedAt: new Date().toISOString(),
      };

      return {
        success: true,
        newState,
        isGameOver: hasWon || isDraw,
        winnerId: hasWon ? action.playerId : null,
      };
    }

    return { success: false, errorMessage: 'Invalid action' };
  }

  // Detect 5-in-a-row sequences and mark chips as partOfSequence: true
  private detectAndProtectSequences(
    board: SequenceCell[][],
    playerId: string,
  ): { sequences: number; board: SequenceCell[][] } {
    const updatedBoard = board.map((r) => r.map((c) => ({ ...c })));
    let sequenceCount = 0;
    const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];

    // Track cells already claimed by completed sequences to allow sharing at most 1 common chip
    const claimedCells = new Set<string>();

    for (let r = 0; r < 10; r++) {
      for (let c = 0; c < 10; c++) {
        for (const [dr, dc] of dirs) {
          const cells: { r: number; c: number }[] = [];
          for (let i = 0; i < 5; i++) {
            const nr = r + dr * i;
            const nc = c + dc * i;
            if (nr < 0 || nr >= 10 || nc < 0 || nc >= 10) break;
            const cell = updatedBoard[nr][nc];
            if (cell.occupiedBy === playerId || cell.occupiedBy === 'FREE') {
              cells.push({ r: nr, c: nc });
            } else {
              break;
            }
          }

          if (cells.length === 5) {
            // Count how many non-free cells in this 5 are already claimed
            const alreadyClaimedNonFree = cells.filter(
              (p) => updatedBoard[p.r][p.c].occupiedBy === playerId && claimedCells.has(`${p.r},${p.c}`),
            ).length;

            // Two sequences can share at most 1 common chip
            if (alreadyClaimedNonFree <= 1) {
              sequenceCount++;
              for (const p of cells) {
                if (updatedBoard[p.r][p.c].occupiedBy === playerId) {
                  updatedBoard[p.r][p.c].partOfSequence = true;
                  claimedCells.add(`${p.r},${p.c}`);
                }
              }
            }
          }
        }
      }
    }

    return { sequences: sequenceCount, board: updatedBoard };
  }
}
