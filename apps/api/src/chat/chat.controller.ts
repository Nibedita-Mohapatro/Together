import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ChatService } from './chat.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser, AuthenticatedUser } from '../auth/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Get('direct/:partnerId')
  async getDirectConversation(
    @Param('partnerId') partnerId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.chatService.getOrCreateDirectConversation(user.id, partnerId);
  }

  @Get(':conversationId/messages')
  async getMessages(
    @Param('conversationId') conversationId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.chatService.getMessages(conversationId, user.id);
  }

  @Post(':conversationId/messages')
  async sendMessage(
    @Param('conversationId') conversationId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() body: { text: string; messageType?: 'TEXT' | 'EMOJI' | 'ROOM_INVITE'; data?: any },
  ) {
    return this.chatService.sendMessage(conversationId, user.id, body.text, body.messageType, body.data);
  }
}
