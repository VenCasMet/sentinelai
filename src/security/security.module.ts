import { Module } from '@nestjs/common';
import { RedisModule } from '../database/redis.module';
import { RateLimiterService } from './rate-limiter.service';
import { RiskScoringService } from './risk-scoring.service';
import { AuditLogService } from './audit-log.service';
import { RequestInterceptor } from './request.interceptor';

@Module({
  imports: [RedisModule],
  providers: [
    RateLimiterService,
    RiskScoringService,
    AuditLogService,
    RequestInterceptor,
  ],
  exports: [
    AuditLogService, // 👈 THIS IS CRITICAL
  ],
})
export class SecurityModule {}
