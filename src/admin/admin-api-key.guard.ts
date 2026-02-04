import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
} from '@nestjs/common';
import { Request } from 'express';

@Injectable()
export class AdminApiKeyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const apiKey = request.headers['x-admin-api-key'];

    if (typeof apiKey !== 'string') {
      throw new ForbiddenException('Admin API key missing');
    }

    if (apiKey !== process.env.ADMIN_API_KEY) {
      throw new ForbiddenException('Invalid admin API key');
    }

    return true;
  }
}
