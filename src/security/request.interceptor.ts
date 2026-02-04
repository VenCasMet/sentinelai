import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  ForbiddenException,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { Observable } from 'rxjs';
import { RateLimiterService } from './rate-limiter.service';
import { RiskScoringService } from './risk-scoring.service';
import { RiskDecision } from './risk-score.types';
import { RedisClient } from '../database/redis.client';

@Injectable()
export class RequestInterceptor implements NestInterceptor {
  constructor(
    private readonly rateLimiter: RateLimiterService,
    private readonly riskScorer: RiskScoringService,
    private readonly redis: RedisClient, // 👈 metrics storage
  ) {}

  async intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Promise<Observable<unknown>> {
    const http = context.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();

    /* ======================================================
       ✅ CONTROL-PLANE BYPASS
       ====================================================== */
    if (request.originalUrl.startsWith('/admin')) {
      return next.handle();
    }

    /* ======================================================
       📊 METRICS: total requests
       ====================================================== */
    await this.redis.incr('metrics:requests_total');

    /* ======================================================
       🔐 SECURITY PIPELINE
       ====================================================== */

    const ip = this.extractIp(request);
    const userAgent = this.extractUserAgent(request);

    const requestCount = await this.rateLimiter.checkLimit(ip);

    const { score, decision } = await this.riskScorer.evaluate({
      ip,
      path: request.originalUrl,
      method: request.method,
      userAgent,
      requestCount,
    });

    /* ======================================================
       📤 SECURITY HEADERS
       ====================================================== */
    response.setHeader('X-Sentinel-Risk-Score', String(score));
    response.setHeader('X-Sentinel-Decision', decision);
    response.setHeader('X-Sentinel-Request-Count', String(requestCount));

    /* ======================================================
       🚫 HARD BLOCK
       ====================================================== */
    if (decision === RiskDecision.BLOCK) {
      await this.redis.incr('metrics:requests_blocked');

      throw new ForbiddenException('Request blocked due to high risk');
    }

    return next.handle();
  }

  /* ---------------- Helpers ---------------- */

  private extractIp(request: Request): string {
    const raw = request.headers['x-forwarded-for'];

    if (typeof raw === 'string') {
      return raw.split(',')[0];
    }

    return request.socket.remoteAddress ?? 'unknown';
  }

  private extractUserAgent(request: Request): string | undefined {
    const raw = request.headers['user-agent'];
    return typeof raw === 'string' ? raw : undefined;
  }
}
