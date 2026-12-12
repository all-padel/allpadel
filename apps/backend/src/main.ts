#!/usr/bin/env tsx
// @nx-target-name: serve
import './instrument.js';
import type { DataSource } from 'typeorm';
import { createApp } from './app.js';
import { loadEnv } from './config/env.js';
import { createDataSource } from './shared/infrastructure/database/data-source.js';

async function bootstrap(): Promise<void> {
  const env = loadEnv();

  let dataSource: DataSource | undefined;
  if (env.databaseUrl) {
    dataSource = await createDataSource(env).initialize();
    if (env.runMigrations)
      await dataSource.runMigrations({ transaction: 'each' });
  } else if (env.nodeEnv === 'production') {
    throw new Error('DATABASE_URL est requis en production');
  } else {
    console.warn('[db] DATABASE_URL absent : démarrage sans base de données');
  }

  const app = createApp(env, { dataSource });

  const server = app.listen(env.port, env.host, async (error?: Error) => {
    if (error) throw error;
    console.log(`[ ready ] http://${env.host}:${env.port}`);
    // Signal attendu par `nx serve` pour savoir que le serveur est prêt
    if (process.env.NX_READY_SIGNAL_SOCKET) {
      try {
        const load = new Function('s', 'return import(s)') as (
          s: string,
        ) => Promise<{ emitReadySignal(server: unknown): boolean }>;
        (await load('@nx/js/ready-signal')).emitReadySignal(server);
      } catch {
        // @nx/js absent (image de prod)
      }
    }
  });

  process.on('SIGTERM', () => {
    server.close(async () => {
      await dataSource?.destroy();
      process.exit(0);
    });
  });
}

bootstrap().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
