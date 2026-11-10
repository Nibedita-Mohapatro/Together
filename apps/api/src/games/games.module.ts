import { Module } from '@nestjs/common';
import { EngineRegistryService } from './engines/engine-registry.service';
import { LudoEngine } from './engines/ludo.engine';
import { ChessEngine } from './engines/chess.engine';
import { SequenceEngine } from './engines/sequence.engine';
import { CarromEngine } from './engines/carrom.engine';
import { TambolaEngine } from './engines/tambola.engine';
import { BingoEngine } from './engines/bingo.engine';
import { GuessNumberEngine } from './engines/guess-number.engine';
import { NumberChallengeEngine } from './engines/number-challenge.engine';
import { WordChainEngine } from './engines/word-chain.engine';
import { WordConnectingEngine } from './engines/word-connecting.engine';
import { GuessWordEngine } from './engines/guess-word.engine';
import { DuoCardsEngine } from './engines/duo-cards.engine';
import { CoupleChallengesEngine } from './engines/couple-challenges.engine';
import { GameRoomsService } from './game-rooms/game-rooms.service';
import { GameRoomsController } from './game-rooms/game-rooms.controller';

@Module({
  controllers: [GameRoomsController],
  providers: [
    EngineRegistryService,
    LudoEngine,
    ChessEngine,
    SequenceEngine,
    CarromEngine,
    TambolaEngine,
    BingoEngine,
    GuessNumberEngine,
    NumberChallengeEngine,
    WordChainEngine,
    WordConnectingEngine,
    GuessWordEngine,
    DuoCardsEngine,
    CoupleChallengesEngine,
    GameRoomsService,
  ],
  exports: [GameRoomsService, EngineRegistryService],
})
export class GamesModule {}
