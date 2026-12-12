import 'reflect-metadata'; // requis par @Type() de class-transformer
import type {
  ApiErrorResponse,
  ValidationIssue,
} from '@allpadel/shared-contracts';
import { plainToInstance, type ClassConstructor } from 'class-transformer';
import { validate, type ValidationError } from 'class-validator';
import type { RequestHandler } from 'express';

/**
 * Convertit l'entrée brute en instance du DTO puis la valide avec class-validator.
 * Les champs non déclarés dans le DTO sont refusés (whitelist + forbidNonWhitelisted).
 */
async function toValidDto<T extends object>(
  dtoClass: ClassConstructor<T>,
  input: unknown,
) {
  const dto = plainToInstance(dtoClass, input ?? {});
  const errors = await validate(dto, {
    whitelist: true,
    forbidNonWhitelisted: true,
  });
  return { dto, issues: flatten(errors) };
}

function flatten(errors: ValidationError[], parent = ''): ValidationIssue[] {
  return errors.flatMap((e) => {
    const field = parent ? `${parent}.${e.property}` : e.property;
    const own = e.constraints
      ? [{ field, messages: Object.values(e.constraints) }]
      : [];
    return [...own, ...flatten(e.children ?? [], field)];
  });
}

function reject(issues: ValidationIssue[]): ApiErrorResponse {
  return {
    error: {
      code: 'VALIDATION_ERROR',
      message: 'Requête invalide',
      details: issues,
    },
  };
}

/** Valide `req.body` et le remplace par l'instance du DTO. */
export function validateBody<T extends object>(
  dtoClass: ClassConstructor<T>,
): RequestHandler {
  return async (req, res, next) => {
    const { dto, issues } = await toValidDto(dtoClass, req.body);
    if (issues.length) {
      res.status(400).json(reject(issues));
      return;
    }
    req.body = dto;
    next();
  };
}

/**
 * Valide la query string. `req.query` étant en lecture seule dans Express 5,
 * le DTO est placé dans `res.locals.query`. Les nombres se convertissent avec `@Type(() => Number)`.
 */
export function validateQuery<T extends object>(
  dtoClass: ClassConstructor<T>,
): RequestHandler {
  return async (req, res, next) => {
    const { dto, issues } = await toValidDto(dtoClass, req.query);
    if (issues.length) {
      res.status(400).json(reject(issues));
      return;
    }
    res.locals.query = dto;
    next();
  };
}
