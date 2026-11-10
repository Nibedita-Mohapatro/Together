import { Module } from '@nestjs/common';
import { TogetherGateway } from './together.gateway';
import { AuthModule } from '../auth/auth.module';
import { GamesModule } from '../games/games.module';
import { ChatModule } from '../chat/chat.module';

@Module({
  imports: [AuthModule, GamesModule, ChatModule],
  providers: [TogetherGateway],
  exports: [TogetherGateway],
})
export class RealtimeModule {}
