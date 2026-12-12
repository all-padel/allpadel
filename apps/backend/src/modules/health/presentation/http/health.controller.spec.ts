import type { INestApplication } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import {
  HealthIndicatorService,
  TerminusModule,
  TypeOrmHealthIndicator,
} from '@nestjs/terminus';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import { configureApp } from '../../../../shared/presentation/http/configure-app.js';
import { HealthController } from './health.controller.js';

/** Remplace le ping PostgreSQL par un indicateur dont on choisit l'état. */
async function createApp(databaseUp: boolean): Promise<INestApplication> {
  const moduleRef = await Test.createTestingModule({
    imports: [
      TerminusModule.forRoot({ logger: false }),
      ConfigModule.forRoot({
        ignoreEnvFile: true,
        load: [() => ({ appVersion: '1.2.3' })],
      }),
    ],
    controllers: [HealthController],
  })
    .overrideProvider(TypeOrmHealthIndicator)
    .useFactory({
      inject: [HealthIndicatorService],
      factory: (indicators: HealthIndicatorService) => ({
        pingCheck: (key: string) => ({
          withTimeout: () =>
            databaseUp
              ? indicators.check(key).up()
              : indicators.check(key).down('injoignable'),
        }),
      }),
    })
    .compile();
  const app = configureApp(moduleRef.createNestApplication({ logger: false }));
  await app.init();
  return app;
}

describe('HealthController', () => {
  let app: INestApplication;
  afterEach(() => app?.close());

  it('GET /allpadel-api/health/live répond ok', async () => {
    app = await createApp(false);
    const res = await request(app.getHttpServer()).get(
      '/allpadel-api/health/live',
    );
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('GET /allpadel-api/health répond 200 avec la version quand PostgreSQL répond', async () => {
    app = await createApp(true);
    const res = await request(app.getHttpServer()).get('/allpadel-api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.details.database.status).toBe('up');
    expect(res.body.details.app).toMatchObject({
      status: 'up',
      version: '1.2.3',
    });
  });

  it('GET /allpadel-api/health répond 503 quand PostgreSQL est indisponible', async () => {
    app = await createApp(false);
    const res = await request(app.getHttpServer()).get('/allpadel-api/health');
    expect(res.status).toBe(503);
    expect(res.body.status).toBe('error');
    expect(res.body.details.database.status).toBe('down');
  });
});
