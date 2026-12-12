export type HealthCheckStatus = 'up' | 'down';

/** Réponse de GET /api/health (200 si tout est `up`, 503 sinon). */
export interface HealthResponse {
  status: 'ok' | 'error';
  version: string;
  uptimeSeconds: number;
  /** État de chaque dépendance vérifiée, ex. `{ database: 'up' }`. */
  checks: Record<string, HealthCheckStatus>;
}

/** Réponse de GET /api/health/live : le processus répond, sans vérifier les dépendances. */
export interface LivenessResponse {
  status: 'ok';
}
