import { Injectable, ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto, LoginDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  /**
   * Generate an aesthetically pleasing unique public user ID, e.g. "TOGETHER#4819"
   */
  private async generateUniquePublicId(): Promise<string> {
    let publicId = '';
    let exists = true;
    while (exists) {
      const randomDigits = Math.floor(1000 + Math.random() * 9000);
      publicId = `TOGETHER#${randomDigits}`;
      const found = await this.prisma.user.findUnique({ where: { publicId } });
      if (!found) exists = false;
    }
    return publicId;
  }

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase().trim() },
    });

    if (existing) {
      throw new ConflictException('An account with this email address already exists');
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(dto.password, salt);
    const publicId = await this.generateUniquePublicId();

    const user = await this.prisma.user.create({
      data: {
        email: dto.email.toLowerCase().trim(),
        passwordHash,
        publicId,
        profile: {
          create: {
            displayName: dto.displayName.trim(),
            avatarUrl: `https://api.dicebear.com/7.x/bottts/svg?seed=${publicId}`,
            statusMessage: 'Ready to play Together ♡',
            themePreference: 'cozy-rose',
          },
        },
      },
      include: {
        profile: true,
      },
    });

    const token = this.generateToken(user.id, user.email, user.publicId);

    return {
      token,
      user: {
        id: user.id,
        publicId: user.publicId,
        email: user.email,
        profile: user.profile,
      },
    };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase().trim() },
      include: { profile: true },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email address or password');
    }

    const isMatch = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid email address or password');
    }

    // Update last seen
    await this.prisma.userProfile.update({
      where: { userId: user.id },
      data: { isOnline: true, lastSeenAt: new Date() },
    });

    const token = this.generateToken(user.id, user.email, user.publicId);

    return {
      token,
      user: {
        id: user.id,
        publicId: user.publicId,
        email: user.email,
        profile: user.profile,
      },
    };
  }

  async validateUserById(userId: string) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });
  }

  private generateToken(userId: string, email: string, publicId: string): string {
    const payload = { sub: userId, email, publicId };
    return this.jwtService.sign(payload);
  }
}
