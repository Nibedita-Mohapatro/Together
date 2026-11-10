import { Controller, Get } from '@nestjs/common';
import { GAME_CATALOG } from '@together/shared';

@Controller()
export class AppController {
  @Get()
  getRoot() {
    return {
      name: 'Together ♡ API',
      description: 'Social multiplayer gaming platform for long-distance couples, friends, and connections',
      version: '0.1.0',
      status: 'operational',
      documentation: '/docs',
      gamesAvailable: GAME_CATALOG.length,
      readyGames: GAME_CATALOG.filter((g) => g.isReady).map((g) => g.title),
    };
  }
}
