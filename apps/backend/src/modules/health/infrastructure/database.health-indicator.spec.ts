import type { DataSource } from 'typeorm';
import { describe, expect, it } from 'vitest';
import { DatabaseHealthIndicator } from './database.health-indicator.js';

const fakeDataSource = (
  isInitialized: boolean,
  query: () => Promise<unknown>,
) => ({ isInitialized, query }) as unknown as DataSource;

describe('DatabaseHealthIndicator', () => {
  it('est sain si SELECT 1 répond', async () => {
    const indicator = new DatabaseHealthIndicator(
      fakeDataSource(true, async () => [{ '?column?': 1 }]),
    );
    expect(await indicator.isHealthy()).toBe(true);
  });

  it('est en échec si la requête échoue', async () => {
    const indicator = new DatabaseHealthIndicator(
      fakeDataSource(true, () => Promise.reject(new Error('ECONNREFUSED'))),
    );
    expect(await indicator.isHealthy()).toBe(false);
  });

  it('est en échec si la requête dépasse le délai', async () => {
    const indicator = new DatabaseHealthIndicator(
      fakeDataSource(true, () => new Promise(() => undefined)),
      20,
    );
    expect(await indicator.isHealthy()).toBe(false);
  });

  it('est en échec si la connexion n’est pas initialisée', async () => {
    const indicator = new DatabaseHealthIndicator(
      fakeDataSource(false, async () => []),
    );
    expect(await indicator.isHealthy()).toBe(false);
  });
});
