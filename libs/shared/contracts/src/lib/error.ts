/** Champ refusé par la validation d'une requête. */
export interface ValidationIssue {
  /** Chemin du champ, ex. `players.0.email`. */
  field: string;
  messages: string[];
}

/** Corps renvoyé par l'API pour toute erreur (4xx / 5xx). */
export interface ApiErrorResponse {
  error: {
    /** Code stable, en SCREAMING_SNAKE_CASE, exploitable par le front. */
    code: string;
    message: string;
    /** Présent pour les erreurs de validation (code `VALIDATION_ERROR`). */
    details?: ValidationIssue[];
  };
}
