import { Controller, Get, Patch, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser, AuthenticatedUser } from '../auth/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('search')
  async search(@Query('q') query: string, @CurrentUser() user: AuthenticatedUser) {
    return this.usersService.searchUsers(query || '', user.id);
  }

  @Get(':id')
  async getUser(@Param('id') id: string) {
    return this.usersService.getUserById(id);
  }

  @Patch('profile')
  async updateProfile(
    @CurrentUser() user: AuthenticatedUser,
    @Body()
    body: {
      displayName?: string;
      bio?: string;
      avatarUrl?: string;
      statusMessage?: string;
      themePreference?: string;
    },
  ) {
    return this.usersService.updateProfile(user.id, body);
  }

  @Post('report')
  async report(
    @CurrentUser() user: AuthenticatedUser,
    @Body() body: { reportedUserId: string; reason: string; details?: string },
  ) {
    return this.usersService.reportUser(user.id, body.reportedUserId, body.reason, body.details);
  }
}
