import { describe, expect, it } from 'vitest';
import { loadEnv } from './env.js';

describe('loadEnv', () => {
  const DB = 'postgres://allpadel:allpadel@localhost:5432/allpadel';

  it('applique les valeurs par défaut de développement', () => {
    expect(loadEnv({ DATABASE_URL: DB })).toEqual({
      nodeEnv: 'development',
      host: 'localhost',
      port: 3000,
      appVersion: '0.0.0-dev',
      webDistDir: undefined,
      sentryDsn: undefined,
      databaseUrl: DB,
      runMigrations: false,
    });
  });

  it('convertit les types et ignore les chaînes vides', () => {
    const env = loadEnv({
      DATABASE_URL: DB,
      PORT: '8080',
      RUN_MIGRATIONS: 'true',
      SENTRY_DSN: '',
    });
    expect(env.port).toBe(8080);
    expect(env.runMigrations).toBe(true);
    expect(env.sentryDsn).toBeUndefined();
  });

  it('exige DATABASE_URL hors tests', () => {
    expect(() => loadEnv({})).toThrow(/DATABASE_URL/);
    expect(loadEnv({ NODE_ENV: 'test' }).databaseUrl).toBeUndefined();
  });

  it('active les migrations par défaut en production', () => {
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
