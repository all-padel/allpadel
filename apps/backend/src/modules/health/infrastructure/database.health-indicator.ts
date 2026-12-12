import type { DataSource } from 'typeorm';
import type { HealthIndicator } from '../application/health-indicator.js';

/** Vérifie PostgreSQL avec un `SELECT 1`, abandonné après `timeoutMs`. */
export class DatabaseHealthIndicator implements HealthIndicator {
  readonly name = 'database';

  constructor(
    private readonly dataSource: DataSource,
    private readonly timeoutMs = 2000,
  ) {}

  async isHealthy(): Promise<boolean> {
    if (!this.dataSource.isInitialized) return false;
    let timer: NodeJS.Timeout | undefined;
    const timeout = new Promise<false>((resolve) => {
      timer = setTimeout(() => resolve(false), this.timeoutMs);
    });
    const ping = this.dataSource.query('SELECT 1').then(
      () => true,
      () => false,
    );
    try {
      return await Promise.race([ping, timeout]);
    } finally {
      clearTimeout(timer);
    }
  }
}
