import { Controller, Get } from '@nestjs/common';
import { RedisClient } from './database/redis.client';

@Controller('metrics')
export class MetricsController {
  constructor(private readonly redis: RedisClient) {}

  @Get()
  async metrics() {
    const total = await this.redis.getNumber('metrics:requests_total');
    const blocked = await this.redis.getNumber('metrics:requests_blocked');

    return {
      requests_total: total,
      requests_blocked: blocked,
      timestamp: Date.now(),
    };
  }
}
