import { Injectable } from '@nestjs/common';
import { RedisClient } from '../database/redis.client';
import { RiskContext, RiskDecision, RiskResult } from './risk-score.types';
import { AuditLogService } from './audit-log.service';

@Injectable()
export class RiskScoringService {
  private readonly RISK_TTL = 300; // 5 minutes
  private readonly BAN_TTL = 900; // 15 minutes

  constructor(
    private readonly redis: RedisClient,
    private readonly audit: AuditLogService,
  ) {}

  async evaluate(context: RiskContext): Promise<RiskResult> {
    const riskKey = `risk_score:${context.ip}`;
    const banKey = `ban:${context.ip}`;

    /* 1️⃣ Hard ban check */
    const banned = await this.redis.exists(banKey);
    if (banned) {
      await this.audit.log({
        type: 'REQUEST_BLOCKED',
        ip: context.ip,
        score: 100,
        reason: 'IP is currently banned',
        timestamp: Date.now(),
      });

      return { score: 100, decision: RiskDecision.BLOCK };
    }

    /* 2️⃣ Load previous risk */
    const previousRisk = await this.redis.getNumber(riskKey);

    /* 3️⃣ Calculate delta */
    const delta = this.calculateDelta(context);
    const score = Math.min(previousRisk + delta, 100);

    /* 4️⃣ Persist with decay */
    await this.redis.setNumber(riskKey, score, this.RISK_TTL);

    /* 5️⃣ Escalation logic */

    // 🚨 HARD BAN
    if (score >= 90) {
      await this.redis.setNumber(banKey, 1, this.BAN_TTL);

      await this.audit.log({
        type: 'IP_BANNED',
        ip: context.ip,
        score,
        reason: 'Risk score exceeded ban threshold',
        timestamp: Date.now(),
      });

      return { score, decision: RiskDecision.BLOCK };
    }

    // ⚠️ THROTTLE
    if (score >= 60) {
      return { score, decision: RiskDecision.THROTTLE };
    }

    // ✅ ALLOW
    return { score, decision: RiskDecision.ALLOW };
  }

  /* ---------------- Risk Heuristics ---------------- */

  private calculateDelta(context: RiskContext): number {
    let delta = 0;

    // Volume-based risk
    if (context.requestCount > 50) delta += 20;
    if (context.requestCount > 100) delta += 30;

    // Sensitive paths
    if (this.isSensitivePath(context.path)) delta += 15;

    // User-Agent analysis
    if (!context.userAgent) delta += 10;
    if (this.isSuspiciousAgent(context.userAgent)) delta += 10;

    return delta;
  }

  private isSensitivePath(path: string): boolean {
    return ['/login', '/auth', '/admin'].some((p) =>
      path.toLowerCase().includes(p),
    );
  }

  private isSuspiciousAgent(agent?: string): boolean {
    if (!agent) return true;

    return ['curl', 'wget', 'python', 'bot'].some((a) =>
      agent.toLowerCase().includes(a),
    );
  }
}
