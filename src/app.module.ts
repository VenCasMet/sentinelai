import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { RedisModule } from './database/redis.module';
import { SecurityModule } from './security/security.module';
import { AdminModule } from './admin/admin.module';
import { TestController } from './test.controller';
import { HealthController } from './health.controller';
import { MetricsController } from './metrics.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, // 👈 REQUIRED
    }),
    RedisModule,
    SecurityModule,
    AdminModule,
  ],
  controllers: [TestController, HealthController, MetricsController],
})
export class AppModule {}
