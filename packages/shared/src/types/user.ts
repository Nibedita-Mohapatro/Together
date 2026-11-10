export interface PublicUser {
  id: string;
  publicId: string; // Unique public short identifier, e.g. "TOGETHER#4819"
  username: string;
  displayName: string;
  bio?: string | null;
  avatarUrl?: string | null;
  isOnline: boolean;
  createdAt: string;
}

export type FriendshipStatus = 'none' | 'pending' | 'accepted' | 'rejected' | 'blocked';

export interface FriendSummary {
  userId: string;
  publicId: string;
  displayName: string;
  avatarUrl?: string | null;
  isOnline: boolean;
  isCouple: boolean;
  anniversaryDate?: string | null;
}

export interface CoupleConnection {
  id: string;
  partnerOneId: string;
  partnerTwoId: string;
  activatedAt: string;
  anniversaryDate?: string | null;
  status: 'active' | 'paused' | 'ended';
}
