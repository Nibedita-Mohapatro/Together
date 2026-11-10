import { GameType } from './game';

export type RoomStatus = 'waiting' | 'active' | 'completed' | 'expired';

export interface RoomParticipant {
  userId: string;
  username: string;
  displayName: string;
  avatarUrl?: string | null;
  isHost: boolean;
  isReady: boolean;
  isConnected: boolean;
  joinedAt: string;
}

export interface GameRoomDetails {
  id: string;
  code: string; // Hard-to-guess invitation code, e.g. "COZY-8924"
  gameType: GameType;
  hostId: string;
  status: RoomStatus;
  participants: [RoomParticipant] | [RoomParticipant, RoomParticipant]; // Max 2 players
  createdAt: string;
  expiresAt: string;
}
