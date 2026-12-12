// Additionne les rapports lcov de tous les projets et affiche la couverture globale des lignes.
// GitLab lit la ligne "Couverture globale (lignes) : xx.xx%" (voir `coverage:` dans .gitlab-ci.yml).
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

function findLcov(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return findLcov(path);
    return name === 'lcov.info' ? [path] : [];
  });
}

let found = 0;
let hit = 0;
for (const file of findLcov('coverage')) {
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    if (line.startsWith('LF:')) found += Number(line.slice(3));
    if (line.startsWith('LH:')) hit += Number(line.slice(3));
  }
}
const pct = found === 0 ? 100 : (hit / found) * 100;
console.log(
  `Couverture globale (lignes) : ${pct.toFixed(2)}% (${hit}/${found})`,
);
