import type { MigrationInterface } from 'typeorm';

/**
 * Liste des migrations, dans l'ordre.
 * L'API est bundlée en un seul fichier en production : les migrations doivent être importées
 * explicitement ici (pas de glob). Un test vérifie que chaque fichier du dossier est listé.
 */
export const migrations: Array<new () => MigrationInterface> = [];
