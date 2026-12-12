// Importé en premier par main.ts : Sentry doit être initialisé avant NestJS.
import * as Sentry from '@sentry/nestjs';
import { loadEnv } from './config/env.js';

const env = loadEnv();
if (env.sentryDsn) {
  Sentry.init({
    dsn: env.sentryDsn,
    environment: env.nodeEnv,
    release: `allpadel@${env.appVersion}`,
    tracesSampleRate: env.nodeEnv === 'production' ? 0.1 : 1.0,
  });
}
