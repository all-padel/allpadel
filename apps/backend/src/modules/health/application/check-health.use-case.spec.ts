import { describe, expect, it } from 'vitest';
import { CheckHealthUseCase } from './check-health.use-case.js';
import type { HealthIndicator } from './health-indicator.js';

const indicator = (name: string, healthy: boolean): HealthIndicator => ({
  name,
  isHealthy: async () => healthy,
});

describe('CheckHealthUseCase', () => {
  it('est sain quand toutes les dépendances répondent', async () => {
    const report = await new CheckHealthUseCase([
      indicator('database', true),
    ]).execute();
    expect(report).toEqual({ healthy: true, checks: { database: 'up' } });
  });

  it('est en échec dès qu’une dépendance est indisponible', async () => {
    const report = await new CheckHealthUseCase([
      indicator('database', false),
      indicator('mail', true),
    ]).execute();
    expect(report).toEqual({
      healthy: false,
      checks: { database: 'down', mail: 'up' },
    });
  });

  it('est sain sans aucune dépendance à vérifier', async () => {
    expect((await new CheckHealthUseCase([]).execute()).healthy).toBe(true);
  });
});
