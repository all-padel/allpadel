import './instrument.js';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import type { Env } from './config/env.js';
import { configureApp } from './shared/presentation/http/configure-app.js';

async function bootstrap(): Promise<void> {
  const app = configureApp(await NestFactory.create(AppModule));
  const config = app.get<ConfigService<Env, true>>(ConfigService);
  const host = config.get('host', { infer: true });
  const port = config.get('port', { infer: true });

  await app.listen(port, host);
  Logger.log(`[ ready ] http://${host}:${port}/allpadel-api`, 'Bootstrap');

  // Signal attendu par `nx serve` pour savoir que le serveur est prêt
  if (process.env.NX_READY_SIGNAL_SOCKET) {
    try {
      const load = new Function('s', 'return import(s)') as (
        s: string,
      ) => Promise<{ emitReadySignal(server: unknown): boolean }>;
      (await load('@nx/js/ready-signal')).emitReadySignal(app.getHttpServer());
    } catch {
      // @nx/js absent (image de prod)
    }
  }
}

bootstrap().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
