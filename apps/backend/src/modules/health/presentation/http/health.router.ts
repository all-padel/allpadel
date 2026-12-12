import type {
  HealthResponse,
  LivenessResponse,
} from '@allpadel/shared-contracts';
import { Router } from 'express';
import type { CheckHealthUseCase } from '../../application/check-health.use-case.js';

/**
 * GET /api/health/live : le processus répond, sans vérifier les dépendances (liveness).
 * GET /api/health      : vérifie aussi les dépendances (base de données…) ; 503 si l'une
 *                        d'elles est indisponible. Utilisé par le HEALTHCHECK Docker et la CI.
 */
export function healthRouter(
  checkHealth: CheckHealthUseCase,
  version: string,
): Router {
  const router = Router();

  router.get('/live', (_req, res) => {
    const body: LivenessResponse = { status: 'ok' };
    res.json(body);
  });

  router.get('/', async (_req, res) => {
    const report = await checkHealth.execute();
    const body: HealthResponse = {
      status: report.healthy ? 'ok' : 'error',
      version,
      uptimeSeconds: Math.round(process.uptime()),
      checks: report.checks,
    };
    res
      .set('Cache-Control', 'no-store')
      .status(report.healthy ? 200 : 503)
      .json(body);
  });

  return router;
}
