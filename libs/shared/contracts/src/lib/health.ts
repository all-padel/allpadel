export type HealthIndicatorStatus = 'up' | 'down' | 'degraded';

/** État d'une dépendance vérifiée, avec ses données éventuelles (ex. `version` pour `app`). */
export interface HealthIndicatorDetail {
  status: HealthIndicatorStatus;
  [key: string]: unknown;
}

/**
 * Réponse de GET /allpadel-api/health (format @nestjs/terminus) : 200 si tout est `up`, 503 sinon.
 * `details.app` contient `version` et `uptimeSeconds`, `details.database` l'état de PostgreSQL.
 */
export interface HealthResponse {
  status: 'ok' | 'error' | 'degraded' | 'shutting_down';
  info?: Record<string, HealthIndicatorDetail>;
  error?: Record<string, HealthIndicatorDetail>;
  details: Record<string, HealthIndicatorDetail>;
}

/** Réponse de GET /allpadel-api/health/live : le processus répond, sans vérifier les dépendances. */
export interface LivenessResponse {
  status: 'ok';
}
