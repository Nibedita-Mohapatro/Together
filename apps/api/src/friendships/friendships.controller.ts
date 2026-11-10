import { Controller, Get, Post, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { FriendshipsService } from './friendships.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser, AuthenticatedUser } from '../auth/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('friends')
export class FriendshipsController {
  constructor(private readonly friendshipsService: FriendshipsService) {}

  @Get()
  async getFriends(@CurrentUser() user: AuthenticatedUser) {
    return this.friendshipsService.getFriends(user.id);
  }

  @Get('requests')
  async getPendingRequests(@CurrentUser() user: AuthenticatedUser) {
    return this.friendshipsService.getPendingRequests(user.id);
  }

  @Post('request')
  async sendRequest(
    @CurrentUser() user: AuthenticatedUser,
    @Body() body: { receiverId: string },
  ) {
    return this.friendshipsService.sendFriendRequest(user.id, body.receiverId);
  }

  @Post('accept/:id')
  async acceptRequest(
    @Param('id') requestId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.friendshipsService.acceptFriendRequest(requestId, user.id);
  }

  @Post('decline/:id')
  async declineRequest(
    @Param('id') requestId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.friendshipsService.declineFriendRequest(requestId, user.id);
  }

  @Delete(':id')
  async removeFriend(
    @Param('id') friendshipId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.friendshipsService.removeFriend(friendshipId, user.id);
  }

  @Post('block')
  async blockUser(
    @CurrentUser() user: AuthenticatedUser,
    @Body() body: { targetUserId: string },
  ) {
    return this.friendshipsService.blockUser(user.id, body.targetUserId);
  }

  @Get('couple')
  async getCoupleStatus(@CurrentUser() user: AuthenticatedUser) {
    return this.friendshipsService.getCoupleStatus(user.id);
  }

  @Post('couple/activate')
  async activateCouple(
    @CurrentUser() user: AuthenticatedUser,
    @Body() body: { partnerId: string; anniversaryDate?: string },
  ) {
    return this.friendshipsService.activateCoupleConnection(user.id, body.partnerId, body.anniversaryDate);
  }

  @Delete('couple/:id')
  async disconnectCouple(
    @Param('id') connectionId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.friendshipsService.disconnectCouple(connectionId, user.id);
  }
}
