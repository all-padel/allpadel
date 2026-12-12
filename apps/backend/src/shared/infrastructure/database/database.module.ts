import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import type { Env } from '../../../config/env.js';
import { dataSourceOptions } from './data-source.js';

/** Connexion PostgreSQL partagée. Les migrations en attente s'appliquent au démarrage si RUN_MIGRATIONS=true. */
@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        ...dataSourceOptions({
          databaseUrl: config.get('databaseUrl', { infer: true }),
          nodeEnv: config.get('nodeEnv', { infer: true }),
        }),
        migrationsRun: config.get('runMigrations', { infer: true }),
        migrationsTransactionMode: 'each' as const,
      }),
    }),
  ],
})
export class DatabaseModule {}
