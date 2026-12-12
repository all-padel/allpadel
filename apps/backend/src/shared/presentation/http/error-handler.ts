import type { ApiErrorResponse } from '@allpadel/shared-contracts';
import type { ErrorRequestHandler, RequestHandler } from 'express';
import { DomainError } from '../../domain/domain-error.js';

export const notFoundHandler: RequestHandler = (_req, res) => {
  const body: ApiErrorResponse = {
    error: { code: 'NOT_FOUND', message: 'Ressource introuvable' },
  };
  res.status(404).json(body);
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err?.type === 'entity.parse.failed') {
    const body: ApiErrorResponse = {
      error: { code: 'INVALID_JSON', message: 'Corps JSON mal formé' },
    };
    res.status(400).json(body);
    return;
  }
  if (err instanceof DomainError) {
    const body: ApiErrorResponse = {
      error: { code: err.code, message: err.message },
    };
    res.status(422).json(body);
    return;
  }
  console.error(err);
  const body: ApiErrorResponse = {
    error: { code: 'INTERNAL_ERROR', message: 'Erreur interne' },
  };
  res.status(500).json(body);
};
