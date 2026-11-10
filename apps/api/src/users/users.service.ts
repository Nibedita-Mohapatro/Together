import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async searchUsers(query: string, currentUserId: string) {
    const cleaned = query.trim();
    if (!cleaned) return [];

    return this.prisma.user.findMany({
      where: {
        id: { not: currentUserId },
        isActive: true,
        OR: [
          { publicId: { contains: cleaned.toUpperCase() } },
          { profile: { displayName: { contains: cleaned, mode: 'insensitive' } } },
          { email: { contains: cleaned.toLowerCase(), mode: 'insensitive' } },
        ],
      },
      select: {
        id: true,
        publicId: true,
        profile: {
          select: {
            displayName: true,
            avatarUrl: true,
            bio: true,
            statusMessage: true,
            isOnline: true,
          },
        },
      },
      take: 10,
    });
  }

  async getUserById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        publicId: true,
        createdAt: true,
        profile: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async updateProfile(
    userId: string,
    data: {
      displayName?: string;
      bio?: string;
      avatarUrl?: string;
      statusMessage?: string;
      themePreference?: string;
    },
  ) {
    return this.prisma.userProfile.update({
      where: { userId },
      data,
    });
  }

  async reportUser(reporterId: string, reportedUserId: string, reason: string, details?: string) {
    return this.prisma.userReport.create({
      data: {
        reporterId,
        reportedUserId,
        reason,
        details,
      },
    });
  }
}
