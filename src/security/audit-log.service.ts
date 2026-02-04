import { Injectable } from '@nestjs/common';
import { RedisClient } from '../database/redis.client';
import { AuditLogEntry } from './audit-log.types';

@Injectable()
export class AuditLogService {
  private readonly MAX_LOGS = 1000;

  constructor(private readonly redis: RedisClient) {}

  // eslint-disable-next-line @typescript-eslint/require-await
  async log(entry: AuditLogEntry): Promise<void> {
    const payload = JSON.stringify(entry);

    this.redis.lpush('audit:global', payload);
    this.redis.ltrim('audit:global', 0, this.MAX_LOGS);

    this.redis.lpush(`audit:ip:${entry.ip}`, payload);
    this.redis.ltrim(`audit:ip:${entry.ip}`, 0, this.MAX_LOGS);
  }
}
