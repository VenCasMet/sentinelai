import { Module } from '@nestjs/common';
import Redis from 'ioredis';
import { RedisClient } from './redis.client';

@Module({
  providers: [
    {
      provide: RedisClient,
      useFactory: () => {
        const redisUrl = process.env.REDIS_URL;

        if (!redisUrl) {
          throw new Error('REDIS_URL is not defined');
        }

        return new RedisClient(new Redis(redisUrl));
      },
    },
  ],
  exports: [RedisClient],
})
export class RedisModule {}
