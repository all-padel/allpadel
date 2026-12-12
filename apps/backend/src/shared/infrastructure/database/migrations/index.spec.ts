import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { migrations } from './index.js';

describe('migrations/index', () => {
  it('référence chaque fichier de migration du dossier, dans l’ordre', () => {
    const files = readdirSync(
      join(process.cwd(), 'src/shared/infrastructure/database/migrations'),
    )
      .filter((f) => /^\d+-.+\.ts$/.test(f) && !f.endsWith('.spec.ts'))
      .sort();
    const listed = migrations.map((m) => m.name);
    expect(listed).toHaveLength(files.length);
    for (const file of files) {
      const className = file.replace(/^(\d+)-(.+)\.ts$/, '$2$1');
      expect(
        listed,
        `${file} doit être ajouté à migrations/index.ts`,
      ).toContain(className);
    }
  });
});
