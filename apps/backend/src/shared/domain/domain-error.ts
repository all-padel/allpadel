/**
 * Erreur levée par le domaine quand une règle métier est violée.
 * La couche présentation la traduit en réponse HTTP 4xx.
 */
export class DomainError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'DomainError';
  }
}
