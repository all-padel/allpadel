import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { SentryModule } from '@sentry/nestjs/setup';
import { loadEnv } from './config/env.js';
import { HealthModule } from './modules/health/health.module.js';
import { DatabaseModule } from './shared/infrastructure/database/database.module.js';

const webDistDir = process.env.WEB_DIST_DIR;

/**
 * Module racine : configuration validée par Joi, base de données, puis un module Nest par bounded context.
 * En production, le front compilé (WEB_DIST_DIR) est servi par le backend, hors des routes /allpadel-api.
 */
@Module({
  imports: [
    SentryModule.forRoot(),
    ConfigModule.forRoot({
      isGlobal: true,
      ignoreEnvFile: true,
      validate: (raw) => ({ ...loadEnv(raw) }),
    }),
    DatabaseModule,
    HealthModule,
    ...(webDistDir
      ? [
          ServeStaticModule.forRoot({
            rootPath: webDistDir,
            exclude: ['/allpadel-api/{*path}'],
          }),
        ]
      : []),
  ],
})
export class AppModule {}
