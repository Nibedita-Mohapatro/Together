import { describe, it } from 'node:test';
import * as assert from 'assert';
import { LudoEngine } from '../src/games/engines/ludo.engine';
import { ChessEngine } from '../src/games/engines/chess.engine';
import { SequenceEngine } from '../src/games/engines/sequence.engine';
import { CarromEngine } from '../src/games/engines/carrom.engine';
import { TambolaEngine } from '../src/games/engines/tambola.engine';
import { BingoEngine } from '../src/games/engines/bingo.engine';
import { GuessNumberEngine } from '../src/games/engines/guess-number.engine';
import { NumberChallengeEngine } from '../src/games/engines/number-challenge.engine';
import { WordChainEngine } from '../src/games/engines/word-chain.engine';
import { WordConnectingEngine } from '../src/games/engines/word-connecting.engine';
import { GuessWordEngine } from '../src/games/engines/guess-word.engine';
import { DuoCardsEngine } from '../src/games/engines/duo-cards.engine';
import { CoupleChallengesEngine } from '../src/games/engines/couple-challenges.engine';
import { EngineRegistryService } from '../src/games/engines/engine-registry.service';

describe('Together ♡ — Authoritative Platform Test Suite', () => {
  const p1 = 'user_player1_id';
  const p2 = 'user_player2_id';

  // 1. Engine Registry & 13 Games Verification
  describe('Engine Registry & Complete 13 Games Contract', () => {
    const ludo = new LudoEngine();
    const chess = new ChessEngine();
    const seq = new SequenceEngine();
    const carrom = new CarromEngine();
    const tambola = new TambolaEngine();
    const bingo = new BingoEngine();
    const guessNum = new GuessNumberEngine();
    const numChal = new NumberChallengeEngine();
    const wordChain = new WordChainEngine();
    const wordConn = new WordConnectingEngine();
    const guessWord = new GuessWordEngine();
    const duoCards = new DuoCardsEngine();
    const coupleChal = new CoupleChallengesEngine();

    const registry = new EngineRegistryService(
      ludo, chess, seq, carrom, tambola, bingo,
      guessNum, numChal, wordChain, wordConn,
      guessWord, duoCards, coupleChal,
    );

    it('should have all 13 games registered', () => {
      const games = registry.listSupportedGames();
      assert.equal(games.length, 13);
      assert.ok(games.includes('ludo'));
      assert.ok(games.includes('chess'));
      assert.ok(games.includes('sequence'));
      assert.ok(games.includes('carrom'));
      assert.ok(games.includes('tambola_duel'));
      assert.ok(games.includes('bingo'));
      assert.ok(games.includes('guess_the_number'));
      assert.ok(games.includes('number_challenge'));
      assert.ok(games.includes('word_chain'));
      assert.ok(games.includes('word_connecting'));
      assert.ok(games.includes('guess_the_word'));
      assert.ok(games.includes('card_game_original'));
      assert.ok(games.includes('couple_challenges'));
    });
  });

  // 2. Ludo 1v1 Engine Rules
  describe('Ludo 1v1 Engine', () => {
    const engine = new LudoEngine();

    it('should initialize with 4 tokens in yard (-1) for both players', () => {
      const state = engine.initializeGame(p1, p2);
      assert.equal(state.player1.tokens.length, 4);
      assert.equal(state.player2.tokens.length, 4);
      assert.ok(state.player1.tokens.every((t) => t === -1));
      assert.equal(state.status, 'in_progress');
      assert.equal(state.currentTurnPlayerId, p1);
    });

    it('should reject token movement before rolling dice', () => {
      const state = engine.initializeGame(p1, p2);
      const validation = engine.validateAction(state, {
        actionId: '1',
        sequenceNumber: 1,
        playerId: p1,
        actionType: 'MOVE_TOKEN',
        payload: { tokenIndex: 0 },
        timestamp: new Date().toISOString(),
      });
      assert.equal(validation.valid, false);
      assert.match(validation.reason || '', /roll/i);
    });

    it('should roll dice between 1 and 6 authoritatively', () => {
      const state = engine.initializeGame(p1, p2);
      const res = engine.applyAction(state, {
        actionId: '1',
        sequenceNumber: 1,
        playerId: p1,
        actionType: 'ROLL_DICE',
        payload: {},
        timestamp: new Date().toISOString(),
      });
      assert.equal(res.success, true);
      assert.ok(res.newState?.currentDice! >= 1 && res.newState?.currentDice! <= 6);
    });
  });

  // 3. Chess Engine Rules
  describe('Chess 1v1 Engine', () => {
    const engine = new ChessEngine();

    it('should initialize with standard FIDE starting FEN', () => {
      const state = engine.initializeGame(p1, p2);
      assert.match(state.fen, /^rnbqkbnr\/pppppppp/);
      assert.equal(state.turn, 'w');
      assert.equal(state.currentTurnPlayerId, p1);
    });

    it('should reject illegal chess moves', () => {
      const state = engine.initializeGame(p1, p2);
      const val = engine.validateAction(state, {
        actionId: '1',
        sequenceNumber: 1,
        playerId: p1,
        actionType: 'MOVE',
        payload: { from: 'e2', to: 'e5' }, // Pawn cannot jump 3 squares
        timestamp: new Date().toISOString(),
      });
      assert.equal(val.valid, false);
    });

    it('should accept legal pawn move e2 to e4 and switch turn to Black', () => {
      const state = engine.initializeGame(p1, p2);
      const res = engine.applyAction(state, {
        actionId: '1',
        sequenceNumber: 1,
        playerId: p1,
        actionType: 'MOVE',
        payload: { from: 'e2', to: 'e4' },
        timestamp: new Date().toISOString(),
      });
      assert.equal(res.success, true);
      assert.equal(res.newState?.turn, 'b');
      assert.equal(res.newState?.currentTurnPlayerId, p2);
      assert.equal(res.isGameOver, false);
    });
  });

  // 4. Guess the Number 1v1 Engine
  describe('Guess the Number Engine', () => {
    const engine = new GuessNumberEngine();

    it('should initialize with bounds 1 to 100', () => {
      const state = engine.initializeGame(p1, p2);
      assert.equal(state.minBound, 1);
      assert.equal(state.maxBound, 100);
      assert.ok(state.secretNumber >= 1 && state.secretNumber <= 100);
    });

    it('should narrow bounds on incorrect guess', () => {
      const state = engine.initializeGame(p1, p2);
      state.secretNumber = 50; // Pin secret for deterministic test

      const res = engine.applyAction(state, {
        actionId: '1',
        sequenceNumber: 1,
        playerId: p1,
        actionType: 'GUESS',
        payload: { guess: 20 },
        timestamp: new Date().toISOString(),
      });
      assert.equal(res.success, true);
      assert.equal(res.newState?.minBound, 21);
      assert.equal(res.newState?.currentTurnPlayerId, p2);
    });

    it('should declare victory on exact match', () => {
      const state = engine.initializeGame(p1, p2);
      state.secretNumber = 42;

      const res = engine.applyAction(state, {
        actionId: '1',
        sequenceNumber: 1,
        playerId: p1,
        actionType: 'GUESS',
        payload: { guess: 42 },
        timestamp: new Date().toISOString(),
      });
      assert.equal(res.success, true);
      assert.equal(res.isGameOver, true);
      assert.equal(res.winnerId, p1);
    });
  });

  // 5. Word Chain Engine
  describe('Word Chain Engine', () => {
    const engine = new WordChainEngine();

    it('should enforce first letter matches trailing letter of seed word', () => {
      const state = engine.initializeGame(p1, p2);
      assert.equal(state.currentLetter, 'R'); // TOGETHER ends in R

      // Invalid: starts with 'B' instead of 'R'
      const invalid = engine.validateAction(state, {
        actionId: '1',
        sequenceNumber: 1,
        playerId: p1,
        actionType: 'SUBMIT_WORD',
        payload: { word: 'BANANA' },
        timestamp: new Date().toISOString(),
      });
      assert.equal(invalid.valid, false);

      // Valid: starts with 'R'
      const valid = engine.validateAction(state, {
        actionId: '1',
        sequenceNumber: 1,
        playerId: p1,
        actionType: 'SUBMIT_WORD',
        payload: { word: 'RADIANT' },
        timestamp: new Date().toISOString(),
      });
      assert.equal(valid.valid, true);
    });

    it('should update currentLetter to the trailing letter of the submitted word', () => {
      const state = engine.initializeGame(p1, p2);
      const res = engine.applyAction(state, {
        actionId: '1',
        sequenceNumber: 1,
        playerId: p1,
        actionType: 'SUBMIT_WORD',
        payload: { word: 'RADIANT' }, // ends in T
        timestamp: new Date().toISOString(),
      });
      assert.equal(res.success, true);
      assert.equal(res.newState?.currentLetter, 'T');
      assert.equal(res.newState?.currentTurnPlayerId, p2);
    });
  });

  // 6. Bingo 1v1 Engine
  describe('Bingo 1v1 Engine', () => {
    const engine = new BingoEngine();

    it('should initialize two 5x5 grids with numbers 1..25', () => {
      const state = engine.initializeGame(p1, p2);
      assert.equal(state.player1Grid.length, 5);
      assert.equal(state.player2Grid.length, 5);
      assert.equal(state.markedNumbers.length, 0);
    });

    it('should mark chosen number and alternate turn', () => {
      const state = engine.initializeGame(p1, p2);
      const res = engine.applyAction(state, {
        actionId: '1',
        sequenceNumber: 1,
        playerId: p1,
        actionType: 'PICK_NUMBER',
        payload: { number: 7 },
        timestamp: new Date().toISOString(),
      });
      assert.equal(res.success, true);
      assert.ok(res.newState?.markedNumbers.includes(7));
      assert.equal(res.newState?.currentTurnPlayerId, p2);
    });
  });

  // 7. Tambola Duel 1v1 Engine
  describe('Tambola Duel Engine', () => {
    const engine = new TambolaEngine();

    it('should initialize 3x9 tickets with exactly 5 numbers per row (15 total)', () => {
      const state = engine.initializeGame(p1, p2);
      for (const row of state.player1Ticket.numbers) {
        const count = row.filter((n) => n !== null).length;
        assert.equal(count, 5);
      }
    });

    it('should reject bogus early five claim when numbers are uncalled', () => {
      const state = engine.initializeGame(p1, p2);
      const res = engine.applyAction(state, {
        actionId: '1',
        sequenceNumber: 1,
        playerId: p1,
        actionType: 'CLAIM',
        payload: { pattern: 'earlyFive' },
        timestamp: new Date().toISOString(),
      });
      assert.equal(res.success, false);
      assert.match(res.errorMessage || '', /bogus/i);
    });
  });

  // 8. Together Duo Cards (Original Card Game)
  describe('Together Duo Cards Engine', () => {
    const engine = new DuoCardsEngine();

    it('should deal 7 cards each and reveal starting top card', () => {
      const state = engine.initializeGame(p1, p2);
      assert.equal(state.player1Hand.length, 7);
      assert.equal(state.player2Hand.length, 7);
      assert.ok(state.topDiscardCard);
      assert.ok(['rose', 'lavender', 'sage', 'cream'].includes(state.activeColor));
    });

    it('should draw a card on DRAW_CARD action', () => {
      const state = engine.initializeGame(p1, p2);
      const res = engine.applyAction(state, {
        actionId: '1',
        sequenceNumber: 1,
        playerId: p1,
        actionType: 'DRAW_CARD',
        payload: {},
        timestamp: new Date().toISOString(),
      });
      assert.equal(res.success, true);
      assert.equal(res.newState?.player1Hand.length, 8);
      assert.equal(res.newState?.currentTurnPlayerId, p2);
    });
  });

  // 9. Couple Challenges Engine
  describe('Couple Challenges Engine', () => {
    const engine = new CoupleChallengesEngine();

    it('should allow comfortable skipping without penalties', () => {
      const state = engine.initializeGame(p1, p2);
      assert.equal(state.currentRound, 1);
      assert.equal(state.connectionPoints, 0);

      const res = engine.applyAction(state, {
        actionId: '1',
        sequenceNumber: 1,
        playerId: p1,
        actionType: 'SKIP_CARD',
        payload: {},
        timestamp: new Date().toISOString(),
      });
      assert.equal(res.success, true);
      assert.equal(res.newState?.currentRound, 2);
      assert.equal(res.newState?.connectionPoints, 0); // No penalty
      assert.equal(res.newState?.currentTurnPlayerId, p2);
    });

    it('should award connection points on loving answer', () => {
      const state = engine.initializeGame(p1, p2);
      const res = engine.applyAction(state, {
        actionId: '1',
        sequenceNumber: 1,
        playerId: p1,
        actionType: 'ANSWER_CARD',
        payload: {},
        timestamp: new Date().toISOString(),
      });
      assert.equal(res.success, true);
      assert.equal(res.newState?.connectionPoints, 10);
    });
  });

  // 10. Sequence 1v1 Engine
  describe('Sequence 1v1 Engine', () => {
    const engine = new SequenceEngine();

    it('should initialize 10x10 board with 4 free corners', () => {
      const state = engine.initializeGame(p1, p2);
      assert.equal(state.board.length, 10);
      assert.equal(state.board[0].length, 10);
      assert.equal(state.board[0][0].card, 'FREE');
      assert.equal(state.board[0][9].card, 'FREE');
      assert.equal(state.board[9][0].card, 'FREE');
      assert.equal(state.board[9][9].card, 'FREE');
      assert.equal(state.player1Hand.length, 5);
      assert.equal(state.player2Hand.length, 5);
    });

    it('should reject placing chip on free corner directly by player card', () => {
      const state = engine.initializeGame(p1, p2);
      const val = engine.validateAction(state, {
        actionId: '1',
        sequenceNumber: 1,
        playerId: p1,
        actionType: 'PLACE_CHIP',
        payload: { row: 0, col: 0, cardPlayed: state.player1Hand[0] },
        timestamp: new Date().toISOString(),
      });
      assert.equal(val.valid, false);
    });
  });

  // 11. Carrom 1v1 Engine
  describe('Carrom 1v1 Engine', () => {
    const engine = new CarromEngine();

    it('should initialize with exactly 19 coins (1 queen, 9 white, 9 black)', () => {
      const state = engine.initializeGame(p1, p2);
      assert.equal(state.coins.length, 19);
      const queen = state.coins.filter((c) => c.type === 'queen');
      const white = state.coins.filter((c) => c.type === 'white');
      const black = state.coins.filter((c) => c.type === 'black');
      assert.equal(queen.length, 1);
      assert.equal(white.length, 9);
      assert.equal(black.length, 9);
    });

    it('should process striker shot and alternate turn if nothing is pocketed', () => {
      const state = engine.initializeGame(p1, p2);
      const res = engine.applyAction(state, {
        actionId: '1',
        sequenceNumber: 1,
        playerId: p1,
        actionType: 'SHOOT_STRIKER',
        payload: { strikerX: 250, strikerY: 420, angle: 90, power: 50 },
        timestamp: new Date().toISOString(),
      });
      assert.equal(res.success, true);
      assert.equal(res.newState?.currentTurnPlayerId, p2);
    });
  });

  // 12. Number Challenge Engine
  describe('Number Challenge Engine', () => {
    const engine = new NumberChallengeEngine();

    it('should initialize with round 1 of 5 and first puzzle', () => {
      const state = engine.initializeGame(p1, p2);
      assert.equal(state.currentRound, 1);
      assert.equal(state.totalRounds, 5);
      assert.equal(state.currentPuzzle.round, 1);
      assert.equal(state.currentPuzzle.question, '47 + 38 = ?');
      assert.equal(state.currentPuzzle.correctAnswer, 85);
    });

    it('should increment player score on correct answer', () => {
      const state = engine.initializeGame(p1, p2);
      const res = engine.applyAction(state, {
        actionId: '1',
        sequenceNumber: 1,
        playerId: p1,
        actionType: 'SUBMIT_ANSWER',
        payload: { answer: 85 },
        timestamp: new Date().toISOString(),
      });
      assert.equal(res.success, true);
      assert.equal(res.newState?.scores.player1, 20);
    });
  });

  // 13. Word Connecting Engine
  describe('Word Connecting Engine', () => {
    const engine = new WordConnectingEngine();

    it('should initialize a 4x4 letter grid', () => {
      const state = engine.initializeGame(p1, p2);
      assert.equal(state.grid.length, 4);
      for (const row of state.grid) {
        assert.equal(row.length, 4);
        for (const letter of row) {
          assert.match(letter, /^[A-Z]$/);
        }
      }
    });

    it('should reject words shorter than 3 letters', () => {
      const state = engine.initializeGame(p1, p2);
      const val = engine.validateAction(state, {
        actionId: '1',
        sequenceNumber: 1,
        playerId: p1,
        actionType: 'SUBMIT_WORD',
        payload: {
          word: 'AT',
          path: [{ row: 0, col: 0 }, { row: 0, col: 1 }],
        },
        timestamp: new Date().toISOString(),
      });
      assert.equal(val.valid, false);
      assert.match(val.reason || '', /at least 3 letters/i);
    });
  });

  // 14. Guess the Word Engine
  describe('Guess the Word Engine', () => {
    const engine = new GuessWordEngine();

    it('should initialize masked word and category', () => {
      const state = engine.initializeGame(p1, p2);
      assert.ok(state.category.length > 0);
      assert.ok(state.targetWord.length >= 5);
      assert.equal(state.mistakesCount, 0);
      assert.equal(state.maxMistakes, 6);
      assert.ok(state.revealedMask.includes('_'));
    });

    it('should handle correct letter guess and keep turn', () => {
      const state = engine.initializeGame(p1, p2);
      const firstChar = state.targetWord[0];
      const res = engine.applyAction(state, {
        actionId: '1',
        sequenceNumber: 1,
        playerId: p1,
        actionType: 'GUESS_LETTER',
        payload: { letter: firstChar },
        timestamp: new Date().toISOString(),
      });
      assert.equal(res.success, true);
      assert.ok(res.newState?.revealedMask.includes(firstChar));
      assert.equal(res.newState?.scores.player1, 10);
    });
  });
});
