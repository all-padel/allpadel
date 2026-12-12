import {
  BadRequestException,
  ValidationPipe,
  type ValidationError,
} from '@nestjs/common';
import type { ValidationIssue } from '@allpadel/shared-contracts';

/** Levée par le ValidationPipe global quand un DTO est invalide ; rendue en 400 VALIDATION_ERROR. */
export class RequestValidationException extends BadRequestException {
  constructor(readonly issues: ValidationIssue[]) {
    super('Requête invalide');
  }
}

export function flattenValidationErrors(
  errors: ValidationError[],
  parent = '',
): ValidationIssue[] {
  return errors.flatMap((e) => {
    const field = parent ? `${parent}.${e.property}` : e.property;
    const own = e.constraints
      ? [{ field, messages: Object.values(e.constraints) }]
      : [];
    return [...own, ...flattenValidationErrors(e.children ?? [], field)];
  });
}

/**
 * Pipe global : transforme body / query / params en instances de DTO et les valide avec class-validator.
 * Les champs non déclarés dans le DTO sont refusés.
 */
export function createValidationPipe(): ValidationPipe {
  return new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: true,
    exceptionFactory: (errors) =>
      new RequestValidationException(flattenValidationErrors(errors)),
  });
}
