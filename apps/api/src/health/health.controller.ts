import { Controller, Get, HttpStatus, Res } from '@nestjs/common';
import { Response } from 'express';
import { PrismaService } from '../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import { HealthCheckResponse, DatabaseHealthResponse } from '@together/shared';

@Controller('health')
export class HealthController {
  private readonly startTime = Date.now();

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  @Get()
  getHealth(): HealthCheckResponse {
    const memory = process.memoryUsage();
    return {
      status: 'ok',
      service: 'together-api',
      version: '0.1.0',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor((Date.now() - this.startTime) / 1000),
      environment: this.configService.get<string>('app.nodeEnv', 'development'),
      memoryUsage: {
        rssMb: Math.round((memory.rss / 1024 / 1024) * 100) / 100,
        heapTotalMb: Math.round((memory.heapTotal / 1024 / 1024) * 100) / 100,
        heapUsedMb: Math.round((memory.heapUsed / 1024 / 1024) * 100) / 100,
      },
    };
  }

  @Get('db')
  async getDbHealth(@Res({ passthrough: true }) res: Response): Promise<DatabaseHealthResponse> {
    const pingResult = await this.prisma.ping();

    if (!pingResult.connected) {
      res.status(HttpStatus.SERVICE_UNAVAILABLE);
      return {
        status: 'disconnected',
        database: 'PostgreSQL',
        latencyMs: pingResult.latencyMs,
        timestamp: new Date().toISOString(),
        details: {
          connected: false,
          provider: 'prisma',
          error: pingResult.error,
        },
      };
    }

    return {
      status: 'connected',
      database: 'PostgreSQL',
      latencyMs: pingResult.latencyMs,
      timestamp: new Date().toISOString(),
      details: {
        connected: true,
        provider: 'prisma',
      },
    };
  }
}
