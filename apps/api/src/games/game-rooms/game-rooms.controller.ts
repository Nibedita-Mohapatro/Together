import { Controller, Post, Get, Body, Param, UseGuards } from '@nestjs/common';
import { GameRoomsService } from './game-rooms.service';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { CurrentUser, AuthenticatedUser } from '../../auth/current-user.decorator';
import { GameType, GameAction } from '@together/shared';

@UseGuards(JwtAuthGuard)
@Controller('rooms')
export class GameRoomsController {
  constructor(private readonly roomsService: GameRoomsService) {}

  @Post()
  async createRoom(
    @CurrentUser() user: AuthenticatedUser,
    @Body() body: { gameType: GameType },
  ) {
    return this.roomsService.createRoom(user.id, body.gameType);
  }

  @Post('join')
  async joinRoom(
    @CurrentUser() user: AuthenticatedUser,
    @Body() body: { code: string },
  ) {
    return this.roomsService.joinRoom(body.code, user.id);
  }

  @Get('active')
  async getMyActiveRooms(@CurrentUser() user: AuthenticatedUser) {
    return this.roomsService.getMyActiveRooms(user.id);
  }

  @Get(':code')
  async getRoom(
    @Param('code') code: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.roomsService.getRoomDetails(code, user.id);
  }

  @Post(':code/action')
  async submitAction(
    @Param('code') code: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() action: GameAction,
  ) {
    return this.roomsService.submitGameAction(code, user.id, action);
  }
}
