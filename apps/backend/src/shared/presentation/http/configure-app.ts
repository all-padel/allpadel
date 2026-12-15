import type { INestApplication } from '@nestjs/common';
import { ApiExceptionFilter } from './api-exception.filter.js';
import { createValidationPipe } from './request-validation.exception.js';

/** Réglages HTTP communs à main.ts et aux tests : préfixe /allpadel-api, validation, format des erreurs. */
export function configureApp(app: INestApplication): INestApplication {
  app.setGlobalPrefix('allpadel-api');
  app.useGlobalPipes(createValidationPipe());
  app.useGlobalFilters(new ApiExceptionFilter());
  app.enableShutdownHooks();
  return app;
}
