'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useGetMeQuery, useGetRoomQuery } from '@/store/apiSlice';
import { connectSocket, getSocket } from '@/services/socket';
import { GameAction, GameType } from '@together/shared';
import GameHost from '@/components/games/GameHost';
import RoomChat from '@/components/room/RoomChat';
import FloatingReactions from '@/components/room/FloatingReactions';
import {
  Heart,
  ArrowLeft,
  Copy,
  Check,
  Users,
  Trophy,
  MessageCircle,
  X,
  Sparkles,
} from 'lucide-react';

interface PageProps {
  params: Promise<{ code: string }>;
}

export default function RoomPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const roomCode = resolvedParams.code.toUpperCase();
  const router = useRouter();

  const { data: meData } = useGetMeQuery();
  const { data: initialRoomData, error: roomError, isLoading: isRoomLoading, refetch: refetchRoom } = useGetRoomQuery(roomCode);

  const [gameState, setGameState] = useState<any>(null);
  const [roomDetails, setRoomDetails] = useState<any>(null);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [incomingReaction, setIncomingReaction] = useState<{ emoji: string; timestamp: string } | null>(null);
  const [gameOverData, setGameOverData] = useState<{ winnerId: string | null; finalState: any } | null>(null);

  const [copiedCode, setCopiedCode] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const currentUserId = meData?.id;

  // Sync initial query state
  useEffect(() => {
    if (initialRoomData) {
      setRoomDetails(initialRoomData.room);
      setGameState(initialRoomData.session?.stateSnapshot || null);
    }
  }, [initialRoomData]);

  // Socket.IO lifecycle
  useEffect(() => {
    if (!currentUserId || !roomCode) return;

    const socket = connectSocket();

    const onConnect = () => {
      socket.emit('room:join', { roomCode });
    };

    if (socket.connected) {
      socket.emit('room:join', { roomCode });
    } else {
      socket.on('connect', onConnect);
    }

    // Socket Event Listeners
    socket.on('room:state', (data: any) => {
      if (data.room) setRoomDetails(data.room);
      if (data.gameState) setGameState(data.gameState);
    });

    socket.on('room:player_joined', () => {
      refetchRoom();
    });

    socket.on('game:sync', (newState: any) => {
      setGameState(newState);
    });

    socket.on('game:over', (data: any) => {
      setGameOverData(data);
    });

    socket.on('chat:message', (msg: any) => {
      setChatMessages((prev) => [...prev, msg]);
    });

    socket.on('reaction:received', (react: any) => {
      setIncomingReaction(react);
    });

    socket.on('error:notification', (err: any) => {
      setErrorMessage(err.message || 'Room error');
    });

    return () => {
      socket.emit('room:leave', { roomCode });
      socket.off('connect', onConnect);
      socket.off('room:state');
      socket.off('room:player_joined');
      socket.off('game:sync');
      socket.off('game:over');
      socket.off('chat:message');
      socket.off('reaction:received');
      socket.off('error:notification');
    };
  }, [roomCode, currentUserId, refetchRoom]);

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(roomCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleGameAction = (action: GameAction) => {
    const socket = getSocket();
    socket.emit('game:action', { roomCode, action });
  };

  const handleSendChatMessage = (text: string) => {
    const socket = getSocket();
    socket.emit('chat:send', { roomCode, message: text });
  };

  const handleSendReaction = (emoji: string) => {
    const socket = getSocket();
    socket.emit('reaction:send', { roomCode, emoji });
    setIncomingReaction({ emoji, timestamp: new Date().toISOString() });
  };

  if (isRoomLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cozy-bg">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-full border-4 border-cozy-rose border-t-transparent animate-spin mx-auto" />
          <p className="text-xs font-semibold text-cozy-dark">Connecting to 1v1 Room...</p>
        </div>
      </div>
    );
  }

  if (roomError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cozy-bg p-4">
        <div className="max-w-md bg-white rounded-4xl p-8 border border-cozy-rose/25 text-center space-y-4 shadow-cozy">
          <span className="text-3xl">🔒</span>
          <h2 className="font-display font-bold text-xl text-cozy-dark">Access Restricted</h2>
          <p className="text-xs text-cozy-dark-muted leading-relaxed">
            This private 1v1 room is accessible only to the room host and their invited friend.
          </p>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 px-6 py-3 rounded-2xl bg-cozy-dark text-white text-xs font-bold"
          >
            Return to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const players = roomDetails?.players || [];
  const isFull = players.length >= 2;
  const gameType: GameType = roomDetails?.gameType || 'ludo';

  return (
    <div className="min-h-screen bg-cozy-bg flex flex-col relative pb-20">
      
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-cozy-rose/20 py-3.5 px-4 sm:px-8">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          
          <div className="flex items-center gap-4">
            <Link
              href="/dashboard"
              className="p-2 rounded-xl hover:bg-cozy-cream transition-colors text-cozy-dark"
              title="Return to Dashboard"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>

            <div>
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-base text-cozy-dark capitalize">
                  {gameType.replace('_', ' ')}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-cozy-rose/15 text-cozy-rose-dark text-[10px] font-bold">
                  1v1 Room
                </span>
              </div>
              <span className="text-[10px] text-cozy-dark-muted font-mono">Code: {roomCode}</span>
            </div>
          </div>

          {/* Invitation Code Pill & Chat Toggle */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleCopyCode}
              className="px-3.5 py-1.5 rounded-xl bg-cozy-cream border border-cozy-cream-dark text-xs font-mono font-bold text-cozy-dark flex items-center gap-1.5 hover:bg-cozy-rose-light/50 transition-colors shadow-2xs"
              title="Copy Room Invitation Code"
            >
              <span>{roomCode}</span>
              {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-cozy-dark-muted" />}
            </button>

            <button
              type="button"
              onClick={() => setChatOpen(!chatOpen)}
              className="p-2 rounded-xl bg-white border border-cozy-rose/30 text-cozy-dark hover:bg-cozy-cream transition-colors relative"
              title="Toggle Chat"
            >
              <MessageCircle className="w-4 h-4 text-cozy-rose" />
              {chatMessages.length > 0 && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-500 rounded-full" />
              )}
            </button>
          </div>

        </div>
      </header>

      {/* Main Room Arena */}
      <main className="flex-1 max-w-6xl mx-auto w-full p-4 sm:p-6 flex flex-col items-center justify-center">
        {errorMessage && (
          <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-2xl">
            {errorMessage}
          </div>
        )}

        {!isFull ? (
          /* Waiting Room (1 Player Waiting for Friend) */
          <div className="max-w-md w-full bg-white rounded-4xl p-8 border border-cozy-rose/30 shadow-cozy text-center space-y-6">
            <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-cozy-rose to-cozy-lavender text-white flex items-center justify-center mx-auto shadow-md">
              <Users className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h2 className="font-display font-bold text-2xl text-cozy-dark">
                Waiting for Your Person...
              </h2>
              <p className="text-xs text-cozy-dark-muted leading-relaxed">
                Share this secret invitation code with your partner or friend. The game will automatically launch the moment they enter!
              </p>
            </div>

            {/* Secret Code Card */}
            <div className="bg-cozy-cream/80 p-5 rounded-3xl border border-cozy-cream-dark space-y-2">
              <span className="text-[10px] font-bold text-cozy-dark-muted uppercase tracking-wider block">
                Room Invitation Code
              </span>
              <div className="text-3xl font-mono font-bold text-cozy-dark tracking-widest">
                {roomCode}
              </div>
              <button
                type="button"
                onClick={handleCopyCode}
                className="mt-2 px-4 py-2 rounded-xl bg-white border border-cozy-rose/30 text-xs font-bold text-cozy-dark hover:bg-cozy-rose-light/50 transition-colors inline-flex items-center gap-1.5 shadow-2xs"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-cozy-dark-muted" />}
                <span>{copiedCode ? 'Copied to Clipboard!' : 'Copy Invitation Code'}</span>
              </button>
            </div>

            <div className="flex items-center justify-center gap-2 text-[11px] text-cozy-dark-muted">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <span>Strictly 1v1 • Waiting for Player 2</span>
            </div>
          </div>
        ) : (
          /* Active Game Arena Hosting Game Engine */
          <div className="w-full flex flex-col items-center gap-6">
            <GameHost
              gameType={gameType}
              gameState={gameState}
              currentUserId={currentUserId!}
              onAction={handleGameAction}
            />
          </div>
        )}
      </main>

      {/* Floating Reaction Dock at Bottom Center */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40">
        <FloatingReactions
          onSendReaction={handleSendReaction}
          incomingReaction={incomingReaction}
          triggerConfetti={Boolean(gameOverData)}
        />
      </div>

      {/* In-Room Collapsible Chat Drawer */}
      {chatOpen && (
        <div className="fixed bottom-20 right-4 z-40 w-80 sm:w-96 shadow-cozy-lg animate-in slide-in-from-bottom-5">
          <div className="relative">
            <button
              type="button"
              onClick={() => setChatOpen(false)}
              className="absolute top-2.5 right-2.5 z-10 p-1 rounded-lg text-gray-400 hover:text-cozy-dark"
            >
              <X className="w-4 h-4" />
            </button>
            <RoomChat
              messages={chatMessages}
              currentUserId={currentUserId!}
              onSendMessage={handleSendChatMessage}
            />
          </div>
        </div>
      )}

      {/* Victory / Game Over Celebration Modal */}
      {gameOverData && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white rounded-4xl p-8 border border-cozy-rose/30 shadow-cozy-lg text-center space-y-6 animate-in zoom-in-95">
            <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-amber-400 to-cozy-rose text-white flex items-center justify-center mx-auto shadow-md">
              <Trophy className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h2 className="font-display font-bold text-3xl text-cozy-dark">
                {gameOverData.winnerId === currentUserId ? 'You Won! 🎉' : gameOverData.winnerId ? 'Partner Won! 💖' : 'It\'s a Tie! 🤝'}
              </h2>
              <p className="text-xs text-cozy-dark-muted leading-relaxed">
                What a sweet match! Scores and statistics have been permanently recorded in your history.
              </p>
            </div>

            <div className="flex gap-3">
              <Link
                href="/dashboard"
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cozy-rose to-cozy-lavender text-white font-semibold text-xs shadow-cozy hover:scale-102 transition-all flex items-center justify-center gap-1.5"
              >
                <span>Return to Lobby</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
