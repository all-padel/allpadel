import express, { type Express } from 'express';
import path from 'node:path';
import type { DataSource } from 'typeorm';
import type { Env } from './config/env.js';
import { CheckHealthUseCase } from './modules/health/application/check-health.use-case.js';
import type { HealthIndicator } from './modules/health/application/health-indicator.js';
import { DatabaseHealthIndicator } from './modules/health/infrastructure/database.health-indicator.js';
import { healthRouter } from './modules/health/presentation/http/health.router.js';
import {
  errorHandler,
  notFoundHandler,
} from './shared/presentation/http/error-handler.js';
import { attachSentryErrorHandler } from './shared/infrastructure/observability/sentry.js';

export interface AppDependencies {
  /** Connexion PostgreSQL initialisée (absente dans les tests HTTP sans base). */
  dataSource?: DataSource;
  /** Remplace les indicateurs de santé calculés à partir des dépendances (tests). */
  healthIndicators?: HealthIndicator[];
}

/**
 * Racine de composition : instancie les adapters (infrastructure),
 * les injecte dans les cas d'usage (application) et monte les routeurs REST.
 */
export function createApp(env: Env, deps: AppDependencies = {}): Express {
  // --- Adapters et cas d'usage
  const healthIndicators =
    deps.healthIndicators ??
    (deps.dataSource ? [new DatabaseHealthIndicator(deps.dataSource)] : []);
  const checkHealth = new CheckHealthUseCase(healthIndicators);

  // --- HTTP
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json());

  const api = express.Router();
  api.use('/health', healthRouter(checkHealth, env.appVersion));
  api.use(notFoundHandler);
  app.use('/api', api);

  if (env.webDistDir) {
    const webDistDir = path.resolve(env.webDistDir);
    app.use(express.static(webDistDir));
    app.get('/{*spa}', (_req, res) =>
      res.sendFile(path.join(webDistDir, 'index.html')),
    );
  }

  attachSentryErrorHandler(app, env);
  app.use(errorHandler);
  return app;
}
