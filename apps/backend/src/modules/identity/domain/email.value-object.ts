import { DomainError } from '../../../shared/domain/domain-error.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Value object : une adresse e-mail valide, normalisée en minuscules. */
export class Email {
  private constructor(readonly value: string) {}

  static create(raw: string): Email {
    const normalized = raw.trim().toLowerCase();
    if (!EMAIL_PATTERN.test(normalized)) {
      throw new DomainError(
        'INVALID_EMAIL',
        `Adresse e-mail invalide : "${raw}"`,
      );
    }
    return new Email(normalized);
  }

  equals(other: Email): boolean {
    return this.value === other.value;
  }
}
