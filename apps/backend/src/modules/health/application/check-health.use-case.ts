import type { HealthIndicator } from './health-indicator.js';

export interface HealthReport {
  healthy: boolean;
  checks: Record<string, 'up' | 'down'>;
}

export class CheckHealthUseCase {
  constructor(private readonly indicators: HealthIndicator[]) {}

  async execute(): Promise<HealthReport> {
    const results = await Promise.all(
      this.indicators.map(
        async (i) => [i.name, (await i.isHealthy()) ? 'up' : 'down'] as const,
      ),
    );
    const checks = Object.fromEntries(results);
    return { healthy: results.every(([, status]) => status === 'up'), checks };
  }
}
