import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from './app.js';
import { loadEnv } from './config/env.js';

const env = loadEnv({ NODE_ENV: 'test', APP_VERSION: '1.2.3' });
const app = createApp(env);

describe('API', () => {
  it('GET /api/health/live répond ok', async () => {
    const res = await request(app).get('/api/health/live');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('GET /api/health répond 200 avec la version et l’état des dépendances', async () => {
    const healthy = createApp(env, {
      healthIndicators: [{ name: 'database', isHealthy: async () => true }],
    });
    const res = await request(healthy).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      status: 'ok',
      version: '1.2.3',
      checks: { database: 'up' },
    });
    expect(res.body.uptimeSeconds).toEqual(expect.any(Number));
  });

  it('GET /api/health répond 503 si une dépendance est indisponible', async () => {
    const broken = createApp(env, {
      healthIndicators: [{ name: 'database', isHealthy: async () => false }],
    });
    const res = await request(broken).get('/api/health');
    expect(res.status).toBe(503);
    expect(res.body).toMatchObject({
      status: 'error',
      checks: { database: 'down' },
    });
  });

  it('renvoie une erreur 404 au format ApiErrorResponse', async () => {
    const res = await request(app).get('/api/inconnu');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('renvoie 400 sur un JSON mal formé', async () => {
    const res = await request(app)
      .post('/api/health/live')
      .set('Content-Type', 'application/json')
      .send('{"oups"');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_JSON');
  });
});
