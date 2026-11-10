import { Injectable, BadRequestException, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { FriendshipStatus, CoupleStatus } from '@prisma/client';

@Injectable()
export class FriendshipsService {
  constructor(private readonly prisma: PrismaService) {}

  async getFriends(userId: string) {
    const friendships = await this.prisma.friendship.findMany({
      where: {
        status: FriendshipStatus.ACCEPTED,
        OR: [{ senderId: userId }, { receiverId: userId }],
      },
      include: {
        sender: {
          select: {
            id: true,
            publicId: true,
            profile: true,
          },
        },
        receiver: {
          select: {
            id: true,
            publicId: true,
            profile: true,
          },
        },
      },
    });

    // Check active couple connections
    const coupleConnections = await this.prisma.coupleConnection.findMany({
      where: {
        status: CoupleStatus.ACTIVE,
        OR: [{ partnerOneId: userId }, { partnerTwoId: userId }],
      },
    });

    const couplePartnerIds = new Set(
      coupleConnections.map((c) => (c.partnerOneId === userId ? c.partnerTwoId : c.partnerOneId)),
    );

    return friendships.map((f) => {
      const friend = f.senderId === userId ? f.receiver : f.sender;
      return {
        friendshipId: f.id,
        friendId: friend.id,
        publicId: friend.publicId,
        displayName: friend.profile?.displayName || 'Friend',
        avatarUrl: friend.profile?.avatarUrl,
        statusMessage: friend.profile?.statusMessage,
        isOnline: friend.profile?.isOnline || false,
        isCouple: couplePartnerIds.has(friend.id),
        friendsSince: f.createdAt,
      };
    });
  }

  async getPendingRequests(userId: string) {
    const received = await this.prisma.friendship.findMany({
      where: {
        receiverId: userId,
        status: FriendshipStatus.PENDING,
      },
      include: {
        sender: {
          select: {
            id: true,
            publicId: true,
            profile: true,
          },
        },
      },
    });

    const sent = await this.prisma.friendship.findMany({
      where: {
        senderId: userId,
        status: FriendshipStatus.PENDING,
      },
      include: {
        receiver: {
          select: {
            id: true,
            publicId: true,
            profile: true,
          },
        },
      },
    });

    return {
      received: received.map((r) => ({
        requestId: r.id,
        senderId: r.sender.id,
        publicId: r.sender.publicId,
        displayName: r.sender.profile?.displayName,
        avatarUrl: r.sender.profile?.avatarUrl,
        sentAt: r.createdAt,
      })),
      sent: sent.map((s) => ({
        requestId: s.id,
        receiverId: s.receiver.id,
        publicId: s.receiver.publicId,
        displayName: s.receiver.profile?.displayName,
        avatarUrl: s.receiver.profile?.avatarUrl,
        sentAt: s.createdAt,
      })),
    };
  }

  async sendFriendRequest(senderId: string, receiverId: string) {
    if (senderId === receiverId) {
      throw new BadRequestException('You cannot send a friend request to yourself');
    }

    const receiver = await this.prisma.user.findUnique({ where: { id: receiverId } });
    if (!receiver) {
      throw new NotFoundException('Target user does not exist');
    }

    const existing = await this.prisma.friendship.findFirst({
      where: {
        OR: [
          { senderId, receiverId },
          { senderId: receiverId, receiverId: senderId },
        ],
      },
    });

    if (existing) {
      if (existing.status === FriendshipStatus.ACCEPTED) {
        throw new ConflictException('You are already friends');
      }
      if (existing.status === FriendshipStatus.BLOCKED) {
        throw new BadRequestException('Action cannot be completed');
      }
      throw new ConflictException('A friendship request is already pending');
    }

    const friendship = await this.prisma.friendship.create({
      data: {
        senderId,
        receiverId,
        status: FriendshipStatus.PENDING,
      },
    });

    // Create notification
    await this.prisma.notification.create({
      data: {
        recipientId: receiverId,
        senderId,
        type: 'FRIEND_REQUEST',
        title: 'New Friend Request',
        message: 'Someone wants to connect and play games with you!',
        data: { friendshipId: friendship.id },
      },
    });

    return { success: true, friendshipId: friendship.id };
  }

  async acceptFriendRequest(requestId: string, userId: string) {
    const friendship = await this.prisma.friendship.findUnique({
      where: { id: requestId },
    });

    if (!friendship || friendship.receiverId !== userId) {
      throw new NotFoundException('Friend request not found');
    }

    const updated = await this.prisma.friendship.update({
      where: { id: requestId },
      data: { status: FriendshipStatus.ACCEPTED },
    });

    await this.prisma.notification.create({
      data: {
        recipientId: friendship.senderId,
        senderId: userId,
        type: 'FRIEND_ACCEPTED',
        title: 'Friend Request Accepted',
        message: 'Your friend request was accepted! You can now invite each other to 1v1 games.',
      },
    });

    return { success: true, friendship: updated };
  }

  async declineFriendRequest(requestId: string, userId: string) {
    const friendship = await this.prisma.friendship.findUnique({
      where: { id: requestId },
    });

    if (!friendship || (friendship.receiverId !== userId && friendship.senderId !== userId)) {
      throw new NotFoundException('Friend request not found');
    }

    await this.prisma.friendship.delete({ where: { id: requestId } });
    return { success: true };
  }

  async removeFriend(friendshipId: string, userId: string) {
    const friendship = await this.prisma.friendship.findUnique({
      where: { id: friendshipId },
    });

    if (!friendship || (friendship.senderId !== userId && friendship.receiverId !== userId)) {
      throw new NotFoundException('Friendship not found');
    }

    await this.prisma.friendship.delete({ where: { id: friendshipId } });
    return { success: true };
  }

  async blockUser(userId: string, targetUserId: string) {
    // Delete any existing friendship or set to blocked
    const existing = await this.prisma.friendship.findFirst({
      where: {
        OR: [
          { senderId: userId, receiverId: targetUserId },
          { senderId: targetUserId, receiverId: userId },
        ],
      },
    });

    if (existing) {
      await this.prisma.friendship.update({
        where: { id: existing.id },
        data: { status: FriendshipStatus.BLOCKED },
      });
    } else {
      await this.prisma.friendship.create({
        data: {
          senderId: userId,
          receiverId: targetUserId,
          status: FriendshipStatus.BLOCKED,
        },
      });
    }

    return { success: true, message: 'User blocked' };
  }

  // Optional Couple Connection
  async getCoupleStatus(userId: string) {
    const couple = await this.prisma.coupleConnection.findFirst({
      where: {
        status: CoupleStatus.ACTIVE,
        OR: [{ partnerOneId: userId }, { partnerTwoId: userId }],
      },
      include: {
        partnerOne: { select: { id: true, publicId: true, profile: true } },
        partnerTwo: { select: { id: true, publicId: true, profile: true } },
      },
    });

    if (!couple) return null;

    const partner = couple.partnerOneId === userId ? couple.partnerTwo : couple.partnerOne;
    return {
      connectionId: couple.id,
      partnerId: partner.id,
      partnerPublicId: partner.publicId,
      partnerName: partner.profile?.displayName,
      partnerAvatar: partner.profile?.avatarUrl,
      activatedAt: couple.activatedAt,
      anniversaryDate: couple.anniversaryDate,
      daysTogether: Math.floor((Date.now() - new Date(couple.activatedAt).getTime()) / (1000 * 60 * 60 * 24)),
    };
  }

  async activateCoupleConnection(userId: string, partnerId: string, anniversaryDate?: string) {
    // Check if either is already in a couple
    const active = await this.prisma.coupleConnection.findFirst({
      where: {
        status: CoupleStatus.ACTIVE,
        OR: [
          { partnerOneId: userId },
          { partnerTwoId: userId },
          { partnerOneId: partnerId },
          { partnerTwoId: partnerId },
        ],
      },
    });

    if (active) {
      throw new ConflictException('One of the users already has an active couple connection');
    }

    return this.prisma.coupleConnection.create({
      data: {
        partnerOneId: userId,
        partnerTwoId: partnerId,
        status: CoupleStatus.ACTIVE,
        anniversaryDate: anniversaryDate ? new Date(anniversaryDate) : new Date(),
      },
    });
  }

  async disconnectCouple(connectionId: string, userId: string) {
    const connection = await this.prisma.coupleConnection.findUnique({
      where: { id: connectionId },
    });

    if (!connection || (connection.partnerOneId !== userId && connection.partnerTwoId !== userId)) {
      throw new NotFoundException('Couple connection not found');
    }

    await this.prisma.coupleConnection.update({
      where: { id: connectionId },
      data: { status: CoupleStatus.ENDED },
    });

    return { success: true };
  }
}
