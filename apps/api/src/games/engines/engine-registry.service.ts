import { Injectable, NotFoundException } from '@nestjs/common';
import { GameType, IGameEngine } from '@together/shared';
import { LudoEngine } from './ludo.engine';
import { ChessEngine } from './chess.engine';
import { SequenceEngine } from './sequence.engine';
import { CarromEngine } from './carrom.engine';
import { TambolaEngine } from './tambola.engine';
import { BingoEngine } from './bingo.engine';
import { GuessNumberEngine } from './guess-number.engine';
import { NumberChallengeEngine } from './number-challenge.engine';
import { WordChainEngine } from './word-chain.engine';
import { WordConnectingEngine } from './word-connecting.engine';
import { GuessWordEngine } from './guess-word.engine';
import { DuoCardsEngine } from './duo-cards.engine';
import { CoupleChallengesEngine } from './couple-challenges.engine';

@Injectable()
export class EngineRegistryService {
  private readonly engines = new Map<GameType, IGameEngine>();

  constructor(
    ludo: LudoEngine,
    chess: ChessEngine,
    sequence: SequenceEngine,
    carrom: CarromEngine,
    tambola: TambolaEngine,
    bingo: BingoEngine,
    guessNumber: GuessNumberEngine,
    numberChallenge: NumberChallengeEngine,
    wordChain: WordChainEngine,
    wordConnecting: WordConnectingEngine,
    guessWord: GuessWordEngine,
    duoCards: DuoCardsEngine,
    coupleChallenges: CoupleChallengesEngine,
  ) {
    this.engines.set('ludo', ludo);
    this.engines.set('chess', chess);
    this.engines.set('sequence', sequence);
    this.engines.set('carrom', carrom);
    this.engines.set('tambola_duel', tambola);
    this.engines.set('bingo', bingo);
    this.engines.set('guess_the_number', guessNumber);
    this.engines.set('number_challenge', numberChallenge);
    this.engines.set('word_chain', wordChain);
    this.engines.set('word_connecting', wordConnecting);
    this.engines.set('guess_the_word', guessWord);
    this.engines.set('card_game_original', duoCards);
    this.engines.set('couple_challenges', coupleChallenges);
  }

  getEngine(gameType: GameType): IGameEngine {
    const engine = this.engines.get(gameType);
    if (!engine) {
      throw new NotFoundException(`No game engine registered for game type: ${gameType}`);
    }
    return engine;
  }

  listSupportedGames(): GameType[] {
    return Array.from(this.engines.keys());
  }
}
