import { describe, expect, it } from 'vitest';
import { loadEnv } from './env.js';

describe('loadEnv', () => {
  it('applique les valeurs par défaut de développement', () => {
    expect(loadEnv({})).toEqual({
      nodeEnv: 'development',
      host: 'localhost',
      port: 3000,
      appVersion: '0.0.0-dev',
      webDistDir: undefined,
      sentryDsn: undefined,
      databaseUrl: undefined,
      runMigrations: false,
    });
  });

  it('convertit les types et ignore les chaînes vides', () => {
    const env = loadEnv({
      PORT: '8080',
      RUN_MIGRATIONS: 'true',
      SENTRY_DSN: '',
    });
    expect(env.port).toBe(8080);
    expect(env.runMigrations).toBe(true);
    expect(env.sentryDsn).toBeUndefined();
  });

  it('exige DATABASE_URL en production et active les migrations par défaut', () => {
    expect(() => loadEnv({ NODE_ENV: 'production' })).toThrow(/DATABASE_URL/);
    const env = loadEnv({
      NODE_ENV: 'production',
      DATABASE_URL: 'postgres://u:p@db:5432/allpadel',
    });
    expect(env.runMigrations).toBe(true);
  });

  it('liste toutes les variables invalides', () => {
    expect(() => loadEnv({ PORT: 'abc', DATABASE_URL: 'mysql://x' })).toThrow(
      /PORT[\s\S]*DATABASE_URL/,
    );
  });
});
