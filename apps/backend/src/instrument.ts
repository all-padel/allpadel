// Importé en premier par main.ts : Sentry doit être initialisé avant Express.
import { loadEnv } from './config/env.js';
import { initSentry } from './shared/infrastructure/observability/sentry.js';

initSentry(loadEnv());
