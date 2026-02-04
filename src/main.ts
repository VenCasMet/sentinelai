import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { RequestInterceptor } from './security/request.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 🔥 Now Nest can resolve it
  app.useGlobalInterceptors(app.get(RequestInterceptor));

  await app.listen(3000);
}
bootstrap();
