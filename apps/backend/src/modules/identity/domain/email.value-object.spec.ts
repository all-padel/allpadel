import { describe, expect, it } from 'vitest';
import { DomainError } from '../../../shared/domain/domain-error.js';
import { Email } from './email.value-object.js';

describe('Email', () => {
  it('normalise la casse et les espaces', () => {
    expect(Email.create('  Joueur@AllPadel.fr ').value).toBe(
      'joueur@allpadel.fr',
    );
  });

  it.each(['', 'sans-arobase', 'a@b', 'a b@c.fr'])('refuse "%s"', (raw) => {
    expect(() => Email.create(raw)).toThrow(DomainError);
  });

  it('compare par valeur', () => {
    expect(Email.create('a@b.fr').equals(Email.create('A@B.FR'))).toBe(true);
  });
});
