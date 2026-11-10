import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { GameRoomsService } from '../games/game-rooms/game-rooms.service';
import { ChatService } from '../chat/chat.service';
import { PrismaService } from '../prisma/prisma.service';
import { GameAction } from '@together/shared';

@WebSocketGateway({
  cors: {
    origin: '*',
    credentials: true,
  },
})
export class TogetherGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(TogetherGateway.name);
  private readonly userSockets = new Map<string, string>(); // userId -> socketId
  private readonly socketUsers = new Map<string, string>(); // socketId -> userId

  constructor(
    private readonly jwtService: JwtService,
    private readonly gameRoomsService: GameRoomsService,
    private readonly chatService: ChatService,
    private readonly prisma: PrismaService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const token =
        client.handshake.auth?.token ||
        client.handshake.headers?.authorization?.replace('Bearer ', '');

      if (!token) {
        this.logger.warn(`Unauthenticated socket connection rejected: ${client.id}`);
        client.disconnect();
        return;
      }

      const payload = this.jwtService.verify(token);
      const userId = payload.sub;

      this.userSockets.set(userId, client.id);
      this.socketUsers.set(client.id, userId);

      // Update online status in database
      await this.prisma.userProfile.updateMany({
        where: { userId },
        data: { isOnline: true },
      });

      this.logger.log(`User ${userId} connected on socket ${client.id}`);
    } catch (err: any) {
      this.logger.warn(`Socket auth error on ${client.id}: ${err.message}`);
      client.disconnect();
    }
  }

  async handleDisconnect(client: Socket) {
    const userId = this.socketUsers.get(client.id);
    if (userId) {
      this.userSockets.delete(userId);
      this.socketUsers.delete(client.id);

      // Update offline status
      await this.prisma.userProfile.updateMany({
        where: { userId },
        data: { isOnline: false, lastSeenAt: new Date() },
      });

      this.logger.log(`User ${userId} disconnected from socket ${client.id}`);
    }
  }

  @SubscribeMessage('room:join')
  async handleRoomJoin(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { roomCode: string },
  ) {
    const userId = this.socketUsers.get(client.id);
    if (!userId) return;

    try {
      const { room, session } = await this.gameRoomsService.getRoomDetails(
        payload.roomCode,
        userId,
      );

      const roomChannel = `room_${room.code}`;
      client.join(roomChannel);

      // Broadcast to room that player has joined / reconnected
      this.server.to(roomChannel).emit('room:player_joined', {
        userId,
        socketId: client.id,
      });

      // Send the authoritative state to the joining user
      client.emit('room:state', {
        room,
        gameState: session?.stateSnapshot || null,
      });

      this.logger.log(`User ${userId} joined room channel ${roomChannel}`);
    } catch (err: any) {
      client.emit('error:notification', {
        code: 'ROOM_JOIN_ERROR',
        message: err.message || 'Could not join room',
      });
    }
  }

  @SubscribeMessage('room:leave')
  handleRoomLeave(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { roomCode: string },
  ) {
    const userId = this.socketUsers.get(client.id);
    const roomChannel = `room_${payload.roomCode}`;
    client.leave(roomChannel);

    this.server.to(roomChannel).emit('room:player_left', {
      userId,
      reason: 'User left room',
    });
  }

  @SubscribeMessage('game:action')
  async handleGameAction(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { roomCode: string; action: GameAction },
  ) {
    const userId = this.socketUsers.get(client.id);
    if (!userId) return;

    try {
      const result = await this.gameRoomsService.submitGameAction(
        payload.roomCode,
        userId,
        payload.action,
      );

      const roomChannel = `room_${payload.roomCode}`;

      // Broadcast authoritative state synchronization to both players
      this.server.to(roomChannel).emit('game:sync', result.newState);

      if (result.isGameOver) {
        this.server.to(roomChannel).emit('game:over', {
          winnerId: result.winnerId,
          finalState: result.newState,
        });
      }
    } catch (err: any) {
      client.emit('game:action_rejected', {
        actionId: payload.action.actionId,
        reason: err.message || 'Action was rejected by server',
      });
    }
  }

  @SubscribeMessage('chat:send')
  async handleChatSend(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { roomCode: string; message: string },
  ) {
    const userId = this.socketUsers.get(client.id);
    if (!userId || !payload.message.trim()) return;

    const roomChannel = `room_${payload.roomCode}`;
    const timestamp = new Date().toISOString();

    this.server.to(roomChannel).emit('chat:message', {
      id: `msg_${Date.now()}`,
      senderId: userId,
      message: payload.message.trim(),
      timestamp,
    });
  }

  @SubscribeMessage('reaction:send')
  handleReactionSend(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { roomCode: string; emoji: string },
  ) {
    const userId = this.socketUsers.get(client.id);
    if (!userId || !payload.emoji) return;

    const roomChannel = `room_${payload.roomCode}`;
    this.server.to(roomChannel).emit('reaction:received', {
      senderId: userId,
      emoji: payload.emoji,
      timestamp: new Date().toISOString(),
    });
  }
}
