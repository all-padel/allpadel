import type { EntitySchema } from 'typeorm';

/**
 * Schémas de persistance TypeORM de tous les modules.
 * Chaque module déclare les siens dans `modules/<contexte>/infrastructure/persistence/*.schema.ts`
 * et les ajoute ici. Les entités du domaine ne portent jamais de décorateur TypeORM.
 */
export const entitySchemas: EntitySchema[] = [];
