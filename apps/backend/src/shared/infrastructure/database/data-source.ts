import { DataSource } from 'typeorm';
import type { Env } from '../../../config/env.js';
import { entitySchemas } from './entities.js';
import { migrations } from './migrations/index.js';
import { SnakeNamingStrategy } from './snake-naming.strategy.js';

export function createDataSource(
  env: Pick<Env, 'databaseUrl' | 'nodeEnv'>,
): DataSource {
  if (!env.databaseUrl)
    throw new Error('DATABASE_URL est requis pour se connecter à PostgreSQL');
  return new DataSource({
    type: 'postgres',
    url: env.databaseUrl,
    entities: entitySchemas,
    migrations,
    namingStrategy: new SnakeNamingStrategy(),
    // Le schéma n'évolue QUE par migrations
    synchronize: false,
    migrationsRun: false,
    migrationsTableName: 'typeorm_migrations',
    logging:
      env.nodeEnv === 'development'
        ? ['error', 'warn', 'migration']
        : ['error', 'migration'],
  });
}
