import { Injectable, ForbiddenException } from '@nestjs/common';
import { RedisClient } from '../database/redis.client';

@Injectable()
export class RateLimiterService {
  private readonly WINDOW_SIZE = 60; // seconds
  private readonly MAX_REQUESTS = 100;

  constructor(private readonly redis: RedisClient) {}

  /**
   * Sliding window rate limiter
   * Returns current request count for risk scoring
   */
  async checkLimit(ip: string): Promise<number> {
    const key = `rate_limit:${ip}`;
    const now = Date.now();

    // Add current request timestamp
    await this.redis.zadd(key, now, now.toString());

    // Remove requests outside the window
    await this.redis.zremrangebyscore(key, 0, now - this.WINDOW_SIZE * 1000);

    // Count requests in the window
    const requestCount = await this.redis.zcard(key);

    // Ensure key expires
    await this.redis.expire(key, this.WINDOW_SIZE);

    // Hard cutoff (absolute abuse)
    if (requestCount > this.MAX_REQUESTS * 2) {
      throw new ForbiddenException('Too many requests');
    }

    return requestCount;
  }
}
