import * as Sentry from '@sentry/node';
import type { Express } from 'express';
import type { Env } from '../../../config/env.js';

/** À appeler avant de créer l'application Express. Sans DSN, Sentry reste désactivé. */
export function initSentry(env: Env): void {
  if (!env.sentryDsn) return;
  Sentry.init({
    dsn: env.sentryDsn,
    environment: env.nodeEnv,
    release: `allpadel@${env.appVersion}`,
    tracesSampleRate: env.nodeEnv === 'production' ? 0.1 : 1.0,
  });
}

export function attachSentryErrorHandler(app: Express, env: Env): void {
  if (env.sentryDsn) Sentry.setupExpressErrorHandler(app);
}
