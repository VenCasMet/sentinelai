import { Injectable } from '@nestjs/common';
import { RedisClient } from '../database/redis.client';

@Injectable()
export class AdminService {
  constructor(private readonly redis: RedisClient) {}

  /* ---------------- BANS ---------------- */

  async getActiveBans() {
    const keys = await this.redis.scanKeys('ban:*');

    return keys.map((k) => k.replace('ban:', ''));
  }

  async removeBan(ip: string) {
    await this.redis.delete(`ban:${ip}`);

    return {
      message: 'IP unbanned successfully',
      ip,
    };
  }

  /* ---------------- RISK ---------------- */

  async getRiskForIp(ip: string) {
    const riskKey = `risk_score:${ip}`;
    const banKey = `ban:${ip}`;

    const score = await this.redis.getNumber(riskKey);
    const banned = await this.redis.exists(banKey);

    return {
      ip,
      score,
      banned,
    };
  }
}
