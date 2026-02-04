import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { RedisModule } from '../database/redis.module';
import { AdminApiKeyGuard } from './admin-api-key.guard';

@Module({
  imports: [RedisModule],
  controllers: [AdminController],
  providers: [AdminService, AdminApiKeyGuard],
})
export class AdminModule {}
