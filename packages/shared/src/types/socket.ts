import { GameAction, GameType } from './game';

export interface ClientToServerEvents {
  'room:join': (payload: { roomCode: string; token: string }) => void;
  'room:leave': (payload: { roomCode: string }) => void;
  'room:ready': (payload: { roomCode: string; ready: boolean }) => void;
  'game:action': (payload: { roomCode: string; action: GameAction }) => void;
  'chat:send': (payload: { roomCode: string; message: string }) => void;
  'reaction:send': (payload: { roomCode: string; emoji: string }) => void;
  'presence:ping': () => void;
}

export interface ServerToClientEvents {
  'room:state': (data: { room: unknown; gameState?: unknown }) => void;
  'room:player_joined': (player: unknown) => void;
  'room:player_left': (data: { userId: string; reason?: string }) => void;
  'room:player_ready': (data: { userId: string; isReady: boolean }) => void;
  'game:started': (data: { gameType: GameType; initialGameState: unknown }) => void;
  'game:sync': (state: unknown) => void;
  'game:action_rejected': (data: { actionId: string; reason: string }) => void;
  'game:over': (data: { winnerId: string | null; finalState: unknown; stats?: unknown }) => void;
  'chat:message': (data: { id: string; senderId: string; message: string; timestamp: string }) => void;
  'reaction:received': (data: { senderId: string; emoji: string; timestamp: string }) => void;
  'error:notification': (error: { code: string; message: string }) => void;
}
