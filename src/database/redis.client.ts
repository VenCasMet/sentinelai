/* eslint-disable
  @typescript-eslint/no-unsafe-call,
  @typescript-eslint/no-unsafe-member-access,
  @typescript-eslint/no-unsafe-return
*/

import Redis from 'ioredis';

export class RedisClient {
  constructor(private readonly client: Redis) {}

  /* ---------------- Rate Limiting ---------------- */

  zadd(key: string, score: number, member: string): Promise<number> {
    return this.client.zadd(key, score.toString(), member);
  }

  zremrangebyscore(key: string, min: number, max: number): Promise<number> {
    return this.client.zremrangebyscore(key, min, max);
  }

  zcard(key: string): Promise<number> {
    return this.client.zcard(key);
  }

  expire(key: string, seconds: number): Promise<number> {
    return this.client.expire(key, seconds);
  }

  /* ---------------- Risk Engine ---------------- */

  getNumber(key: string): Promise<number> {
    return this.client.get(key).then((v) => Number(v ?? 0));
  }

  setNumber(key: string, value: number, ttlSeconds: number): Promise<void> {
    return this.client
      .set(key, value.toString(), 'EX', ttlSeconds)
      .then(() => undefined);
  }

  exists(key: string): Promise<boolean> {
    return this.client.exists(key).then((v) => v === 1);
  }

  /* ---------------- Admin / Control Plane ---------------- */

  scanKeys(pattern: string): Promise<string[]> {
    return this.client.keys(pattern);
  }

  delete(key: string): Promise<void> {
    return this.client.del(key).then(() => undefined);
  }

  /* ---------------- Audit Logging ---------------- */

  lpush(key: string, value: string): Promise<number> {
    return this.client.lpush(key, value);
  }

  ltrim(key: string, start: number, stop: number): Promise<void> {
    return this.client.ltrim(key, start, stop).then(() => undefined);
  }

  lrange(key: string, start: number, stop: number): Promise<string[]> {
    return this.client.lrange(key, start, stop);
  }
  incr(key: string): Promise<number> {
    return this.client.incr(key);
  }
}
