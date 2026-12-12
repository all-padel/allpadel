import Joi from 'joi';

export interface Env {
  nodeEnv: 'development' | 'production' | 'test';
  host: string;
  port: number;
  appVersion: string;
  /** Dossier du front compilé servi par le backend en production (absent en dev). */
  webDistDir?: string;
  sentryDsn?: string;
  /** Chaîne de connexion PostgreSQL, ex. postgres://user:pass@host:5432/db (obligatoire hors tests). */
  databaseUrl?: string;
  /** Applique les migrations en attente au démarrage (activé par défaut en production). */
  runMigrations: boolean;
}

/** Les chaînes vides (`VAR=` dans un .env) sont traitées comme absentes. */
const optionalString = () => Joi.string().empty('');

const envSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),
  HOST: Joi.string().hostname().default('localhost'),
  PORT: Joi.number().port().default(3000),
  APP_VERSION: optionalString().default('0.0.0-dev'),
  WEB_DIST_DIR: optionalString(),
  SENTRY_DSN: optionalString().uri(),
  DATABASE_URL: optionalString()
    .uri({ scheme: ['postgres', 'postgresql'] })
    .when('NODE_ENV', { is: 'test', otherwise: Joi.required() }), // facultatif seulement pour les tests
  RUN_MIGRATIONS: Joi.boolean().when('NODE_ENV', {
    is: 'production',
    then: Joi.boolean().default(true),
    otherwise: Joi.boolean().default(false),
  }),
}).unknown(true); // process.env contient bien d'autres variables

/**
 * Lit et valide les variables d'environnement avec Joi.
 * Lève une erreur listant toutes les variables invalides : le backend ne démarre pas mal configuré.
 */
export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const { value, error } = envSchema.validate(source, {
    abortEarly: false,
    convert: true,
  });
  if (error) {
    const details = error.details.map((d) => `  - ${d.message}`).join('\n');
    throw new Error(`Configuration invalide :\n${details}`);
  }
  return {
    nodeEnv: value.NODE_ENV,
    host: value.HOST,
    port: value.PORT,
    appVersion: value.APP_VERSION,
    webDistDir: value.WEB_DIST_DIR,
    sentryDsn: value.SENTRY_DSN,
    databaseUrl: value.DATABASE_URL,
    runMigrations: value.RUN_MIGRATIONS,
  };
}
