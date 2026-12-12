import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { ApiErrorResponse } from '@allpadel/shared-contracts';
import { SentryExceptionCaptured } from '@sentry/nestjs';
import type { Response } from 'express';
import { DomainError } from '../../domain/domain-error.js';
import { RequestValidationException } from './request-validation.exception.js';

const CODES: Record<number, string> = {
  400: 'BAD_REQUEST',
  401: 'UNAUTHORIZED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  409: 'CONFLICT',
  413: 'PAYLOAD_TOO_LARGE',
  422: 'UNPROCESSABLE_ENTITY',
  429: 'TOO_MANY_REQUESTS',
};

/** Convertit toute erreur en ApiErrorResponse. Les erreurs inattendues (500) sont envoyées à Sentry. */
@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ApiExceptionFilter.name);

  @SentryExceptionCaptured()
  catch(exception: unknown, host: ArgumentsHost): void {
    const res = host.switchToHttp().getResponse<Response>();
    const [status, body] = this.toResponse(exception);
    if (status >= 500) this.logger.error(exception);
    res.status(status).json(body);
  }

  private toResponse(exception: unknown): [number, ApiErrorResponse] {
    if (exception instanceof RequestValidationException) {
      return [
        400,
        {
          error: {
            code: 'VALIDATION_ERROR',
            message: exception.message,
            details: exception.issues,
          },
        },
      ];
    }
    if (exception instanceof DomainError) {
      return [
        422,
        { error: { code: exception.code, message: exception.message } },
      ];
    }
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const isJsonSyntax =
        status === 400 && exception.cause instanceof SyntaxError;
      return [
        status,
        {
          error: {
            code: isJsonSyntax
              ? 'INVALID_JSON'
              : (CODES[status] ?? `HTTP_${status}`),
            message: isJsonSyntax ? 'Corps JSON mal formé' : exception.message,
          },
        },
      ];
    }
    return [
      HttpStatus.INTERNAL_SERVER_ERROR,
      { error: { code: 'INTERNAL_ERROR', message: 'Erreur interne' } },
    ];
  }
}
