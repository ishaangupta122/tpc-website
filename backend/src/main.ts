import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { ConfigService } from '@nestjs/config';
import { Logger } from '@nestjs/common';
import { Connection } from 'mongoose';
import { getConnectionToken } from '@nestjs/mongoose';
import helmet from 'helmet';
import { config as loadEnvFile } from 'dotenv';
import { uploadRoot } from './core/env';

const DEV_ORIGIN = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

async function bootstrap() {
  loadEnvFile({ quiet: true });
  if (process.env.MOCK_DATA === 'true') {
    if (process.env.NODE_ENV === 'production')
      throw new Error('MOCK_DATA cannot be used in production');
    const { startMockMode } = await import('./mock/mock-mode');
    await startMockMode();
  }
  const { AppModule } = await import('./app.module');
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const config = app.get(ConfigService);
  const logger = new Logger('Bootstrap');
  const production = config.get('NODE_ENV') === 'production';
  const port = config.get<number>('PORT', 3000);

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

  const allowed = String(config.get('CORS_ORIGINS', ''))
    .split(',')
    .map((origin) => origin.trim().replace(/\/$/, ''))
    .filter(Boolean);
  app.enableCors({
    origin: (origin, callback) => {
      const ok =
        !origin ||
        allowed.includes(origin) ||
        (!production && DEV_ORIGIN.test(origin));
      callback(null, ok);
    },
    methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    maxAge: 86400,
  });

  app.useStaticAssets(uploadRoot(), {
    prefix: '/uploads',
    index: false,
    dotfiles: 'ignore',
  });

  app.enableShutdownHooks();
  await app.listen(port);

  const connection = app.get<Connection>(getConnectionToken());
  if (connection.readyState === 1) {
    logger.log('MongoDB connected');
  } else {
    logger.warn('MongoDB not connected yet');
  }
  logger.log(
    `Application is running on port ${port} (${production ? 'production' : 'development'})`,
  );
}
bootstrap();
