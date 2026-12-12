/** Port : une dépendance dont on vérifie la disponibilité (base de données, service externe…). */
export interface HealthIndicator {
  readonly name: string;
  /** Résout `true` si la dépendance répond. Ne doit pas lever d'erreur. */
  isHealthy(): Promise<boolean>;
}
