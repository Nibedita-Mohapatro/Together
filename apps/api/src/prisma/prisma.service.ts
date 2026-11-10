import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  async onModuleInit() {
    try {
      await this.$connect();
      this.logger.log('Connected to PostgreSQL successfully.');
    } catch (error) {
      this.logger.warn(`Initial PostgreSQL connection failed: ${(error as Error).message}. Will retry on queries.`);
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
    this.logger.log('Disconnected from PostgreSQL.');
  }

  /**
   * Health ping to verify database responsiveness and calculate query latency.
   */
  async ping(): Promise<{ connected: boolean; latencyMs: number; error?: string }> {
    const startTime = Date.now();
    try {
      await this.$queryRaw`SELECT 1`;
      const latencyMs = Date.now() - startTime;
      return { connected: true, latencyMs };
    } catch (error) {
      const latencyMs = Date.now() - startTime;
      return {
        connected: false,
        latencyMs,
        error: (error as Error).message || 'Unknown database connection error',
      };
    }
  }
}
