import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { EngineRegistryService } from '../engines/engine-registry.service';
import { GameType, GameAction } from '@together/shared';
import { RoomStatus, SessionStatus, FriendshipStatus } from '@prisma/client';

@Injectable()
export class GameRoomsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly engineRegistry: EngineRegistryService,
  ) {}

  private async generateUniqueRoomCode(): Promise<string> {
    const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    let code = '';
    let exists = true;

    while (exists) {
      let rand = '';
      for (let i = 0; i < 4; i++) {
        rand += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      code = `COZY-${rand}`;
      const found = await this.prisma.gameRoom.findUnique({ where: { code } });
      if (!found) exists = false;
    }
    return code;
  }

  async createRoom(hostId: string, gameType: GameType) {
    // Validate engine exists
    this.engineRegistry.getEngine(gameType);

    const code = await this.generateUniqueRoomCode();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    const room = await this.prisma.gameRoom.create({
      data: {
        code,
        gameType,
        hostId,
        status: RoomStatus.WAITING,
        maxPlayers: 2,
        expiresAt,
        players: {
          create: {
            userId: hostId,
            isHost: true,
            isReady: true,
            isConnected: true,
          },
        },
      },
      include: {
        players: {
          include: {
            user: { select: { id: true, publicId: true, profile: true } },
          },
        },
      },
    });

    return room;
  }

  async joinRoom(code: string, userId: string) {
    const room = await this.prisma.gameRoom.findUnique({
      where: { code: code.toUpperCase().trim() },
      include: {
        players: {
          include: {
            user: { select: { id: true, publicId: true, profile: true } },
          },
        },
        sessions: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });

    if (!room) {
      throw new NotFoundException('Game room not found with this invitation code');
    }

    if (new Date() > room.expiresAt) {
      throw new BadRequestException('This game room invitation code has expired');
    }

    // Check if user is already one of the players (reconnecting)
    const existingPlayer = room.players.find((p) => p.userId === userId);
    if (existingPlayer) {
      return { room, session: room.sessions[0] || null };
    }

    // Strictly enforce 1v1 limit: A third player can NEVER join
    if (room.players.length >= 2) {
      throw new ForbiddenException('This room is strictly 1v1 and is already occupied by two players');
    }

    // Verify friendship before allowing private game entry
    const isFriend = await this.prisma.friendship.findFirst({
      where: {
        status: FriendshipStatus.ACCEPTED,
        OR: [
          { senderId: room.hostId, receiverId: userId },
          { senderId: userId, receiverId: room.hostId },
        ],
      },
    });

    if (!isFriend) {
      throw new ForbiddenException('You must be accepted friends with the room host to join this private room');
    }

    // Add 2nd player to room
    await this.prisma.gameRoomPlayer.create({
      data: {
        roomId: room.id,
        userId,
        isHost: false,
        isReady: true,
        isConnected: true,
      },
    });

    // Initialize authoritative game session with both players
    const engine = this.engineRegistry.getEngine(room.gameType as GameType);
    const initialGameState = engine.initializeGame(room.hostId, userId);

    const session = await this.prisma.gameSession.create({
      data: {
        roomId: room.id,
        gameType: room.gameType,
        status: SessionStatus.IN_PROGRESS,
        currentTurnUserId: initialGameState.currentTurnPlayerId || room.hostId,
        stateSnapshot: initialGameState as any,
        startedAt: new Date(),
      },
    });

    // Update room status to ACTIVE
    const updatedRoom = await this.prisma.gameRoom.update({
      where: { id: room.id },
      data: { status: RoomStatus.ACTIVE },
      include: {
        players: {
          include: {
            user: { select: { id: true, publicId: true, profile: true } },
          },
        },
      },
    });

    return { room: updatedRoom, session };
  }

  async getRoomDetails(code: string, userId: string) {
    const room = await this.prisma.gameRoom.findUnique({
      where: { code: code.toUpperCase().trim() },
      include: {
        players: {
          include: {
            user: { select: { id: true, publicId: true, profile: true } },
          },
        },
        sessions: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });

    if (!room) {
      throw new NotFoundException('Room not found');
    }

    // Check authorization: only the 2 participants can view the room
    const isParticipant = room.players.some((p) => p.userId === userId);
    if (!isParticipant) {
      throw new ForbiddenException('You are not authorized to access this private room');
    }

    return {
      room,
      session: room.sessions[0] || null,
    };
  }

  async submitGameAction(code: string, userId: string, action: Partial<GameAction>) {
    const { room, session } = await this.getRoomDetails(code, userId);

    if (!session || session.status !== SessionStatus.IN_PROGRESS) {
      throw new BadRequestException('No active game session found for this room');
    }

    const engine = this.engineRegistry.getEngine(room.gameType as GameType);
    const currentState = session.stateSnapshot as any;

    const fullAction: GameAction = {
      actionId: action.actionId || `act_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      sequenceNumber: action.sequenceNumber || (session.moveCount + 1),
      playerId: userId,
      actionType: action.actionType as any,
      payload: action.payload || {},
      timestamp: action.timestamp || new Date().toISOString(),
    };

    // Validate action authoritatively on backend
    const validation = engine.validateAction(currentState, fullAction);
    if (!validation.valid) {
      throw new BadRequestException(validation.reason || 'Invalid game move');
    }

    // Apply action
    const result = engine.applyAction(currentState, fullAction);
    if (!result.success || !result.newState) {
      throw new BadRequestException(result.errorMessage || 'Failed to apply game move');
    }

    // Record game move in DB
    await this.prisma.gameMove.create({
      data: {
        sessionId: session.id,
        playerId: userId,
        moveSequence: session.moveCount + 1,
        actionType: fullAction.actionType,
        payload: fullAction.payload as any,
      },
    });

    // Update session state snapshot
    const updatedSession = await this.prisma.gameSession.update({
      where: { id: session.id },
      data: {
        stateSnapshot: result.newState as any,
        currentTurnUserId: result.newState.currentTurnPlayerId || null,
        moveCount: session.moveCount + 1,
        status: result.isGameOver ? SessionStatus.COMPLETED : SessionStatus.IN_PROGRESS,
        winnerUserId: result.winnerId || null,
        endedAt: result.isGameOver ? new Date() : null,
      },
    });

    // If game ended, record GameResult and update room
    if (result.isGameOver) {
      const p1 = room.players[0].userId;
      const p2 = room.players[1]?.userId || userId;
      const durationSeconds = Math.floor((Date.now() - new Date(session.startedAt || session.createdAt).getTime()) / 1000);

      await this.prisma.gameResult.create({
        data: {
          sessionId: session.id,
          gameType: room.gameType,
          player1Id: p1,
          player2Id: p2,
          winnerId: result.winnerId || null,
          isDraw: result.winnerId === null,
          durationSeconds,
        },
      });

      await this.prisma.gameRoom.update({
        where: { id: room.id },
        data: { status: RoomStatus.COMPLETED },
      });
    }

    return {
      success: true,
      newState: result.newState,
      isGameOver: result.isGameOver,
      winnerId: result.winnerId,
    };
  }

  async getMyActiveRooms(userId: string) {
    return this.prisma.gameRoom.findMany({
      where: {
        status: { in: [RoomStatus.WAITING, RoomStatus.ACTIVE] },
        players: { some: { userId } },
      },
      include: {
        players: {
          include: {
            user: { select: { id: true, publicId: true, profile: true } },
          },
        },
        sessions: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
