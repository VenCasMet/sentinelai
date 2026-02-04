import { Controller, Get } from '@nestjs/common';
import { RedisClient } from './database/redis.client';

@Controller('health')
export class HealthController {
  constructor(private readonly redis: RedisClient) {}

  @Get()
  async health() {
    try {
      await this.redis.exists('health_check');

      return {
        status: 'ok',
        redis: 'connected',
        timestamp: Date.now(),
      };
    } catch {
      return {
        status: 'error',
        redis: 'disconnected',
      };
    }
  }
}
