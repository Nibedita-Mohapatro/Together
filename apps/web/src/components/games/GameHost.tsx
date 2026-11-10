'use client';

import React from 'react';
import { GameType, GameAction } from '@together/shared';
import LudoGame from './LudoGame';
import ChessGame from './ChessGame';
import SequenceGame from './SequenceGame';
import CarromGame from './CarromGame';
import TambolaGame from './TambolaGame';
import BingoGame from './BingoGame';
import GuessNumberGame from './GuessNumberGame';
import NumberChallengeGame from './NumberChallengeGame';
import WordChainGame from './WordChainGame';
import WordConnectingGame from './WordConnectingGame';
import GuessWordGame from './GuessWordGame';
import DuoCardsGame from './DuoCardsGame';
import CoupleChallengesGame from './CoupleChallengesGame';

interface GameHostProps {
  gameType: GameType;
  gameState: any;
  currentUserId: string;
  onAction: (action: GameAction) => void;
  disabled?: boolean;
}

export default function GameHost({ gameType, gameState, currentUserId, onAction, disabled }: GameHostProps) {
  switch (gameType) {
    case 'ludo':
      return <LudoGame gameState={gameState} currentUserId={currentUserId} onAction={onAction} disabled={disabled} />;
    case 'chess':
      return <ChessGame gameState={gameState} currentUserId={currentUserId} onAction={onAction} disabled={disabled} />;
    case 'sequence':
      return <SequenceGame gameState={gameState} currentUserId={currentUserId} onAction={onAction} disabled={disabled} />;
    case 'carrom':
      return <CarromGame gameState={gameState} currentUserId={currentUserId} onAction={onAction} disabled={disabled} />;
    case 'tambola_duel':
      return <TambolaGame gameState={gameState} currentUserId={currentUserId} onAction={onAction} disabled={disabled} />;
    case 'bingo':
      return <BingoGame gameState={gameState} currentUserId={currentUserId} onAction={onAction} disabled={disabled} />;
    case 'guess_the_number':
      return <GuessNumberGame gameState={gameState} currentUserId={currentUserId} onAction={onAction} disabled={disabled} />;
    case 'number_challenge':
      return <NumberChallengeGame gameState={gameState} currentUserId={currentUserId} onAction={onAction} disabled={disabled} />;
    case 'word_chain':
      return <WordChainGame gameState={gameState} currentUserId={currentUserId} onAction={onAction} disabled={disabled} />;
    case 'word_connecting':
      return <WordConnectingGame gameState={gameState} currentUserId={currentUserId} onAction={onAction} disabled={disabled} />;
    case 'guess_the_word':
      return <GuessWordGame gameState={gameState} currentUserId={currentUserId} onAction={onAction} disabled={disabled} />;
    case 'card_game_original':
      return <DuoCardsGame gameState={gameState} currentUserId={currentUserId} onAction={onAction} disabled={disabled} />;
    case 'couple_challenges':
      return <CoupleChallengesGame gameState={gameState} currentUserId={currentUserId} onAction={onAction} disabled={disabled} />;
    default:
      return (
        <div className="p-8 text-center text-cozy-dark-muted bg-white rounded-3xl border">
          Game mode &ldquo;{gameType}&rdquo; is ready and waiting to start!
        </div>
      );
  }
}
