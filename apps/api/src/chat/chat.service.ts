import { Injectable, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MessageType } from '@prisma/client';

@Injectable()
export class ChatService {
  constructor(private readonly prisma: PrismaService) {}

  async getOrCreateDirectConversation(userAId: string, userBId: string) {
    // Find conversation where both users are members
    const existing = await this.prisma.chatConversation.findFirst({
      where: {
        type: 'DIRECT',
        AND: [
          { members: { some: { userId: userAId } } },
          { members: { some: { userId: userBId } } },
        ],
      },
      include: {
        members: true,
      },
    });

    if (existing) return existing;

    // Create new direct conversation
    return this.prisma.chatConversation.create({
      data: {
        type: 'DIRECT',
        members: {
          create: [{ userId: userAId }, { userId: userBId }],
        },
      },
      include: {
        members: true,
      },
    });
  }

  async getOrCreateRoomConversation(roomId: string, userAId: string, userBId: string) {
    const existing = await this.prisma.chatConversation.findFirst({
      where: { type: 'ROOM', roomId },
      include: { members: true },
    });

    if (existing) return existing;

    return this.prisma.chatConversation.create({
      data: {
        type: 'ROOM',
        roomId,
        members: {
          create: [{ userId: userAId }, { userId: userBId }],
        },
      },
      include: { members: true },
    });
  }

  async getMessages(conversationId: string, userId: string) {
    // Verify membership
    const member = await this.prisma.conversationMember.findUnique({
      where: {
        conversationId_userId: { conversationId, userId },
      },
    });

    if (!member) {
      throw new ForbiddenException('You are not a member of this conversation');
    }

    return this.prisma.chatMessage.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'asc' },
      take: 100,
      include: {
        sender: {
          select: {
            id: true,
            publicId: true,
            profile: {
              select: { displayName: true, avatarUrl: true },
            },
          },
        },
      },
    });
  }

  async sendMessage(
    conversationId: string,
    senderId: string,
    text: string,
    messageType: MessageType = 'TEXT',
    data?: any,
  ) {
    const member = await this.prisma.conversationMember.findUnique({
      where: {
        conversationId_userId: { conversationId, userId: senderId },
      },
    });

    if (!member) {
      throw new ForbiddenException('You are not a member of this conversation');
    }

    return this.prisma.chatMessage.create({
      data: {
        conversationId,
        senderId,
        text,
        messageType,
        data,
      },
      include: {
        sender: {
          select: {
            id: true,
            publicId: true,
            profile: {
              select: { displayName: true, avatarUrl: true },
            },
          },
        },
      },
    });
  }
}
