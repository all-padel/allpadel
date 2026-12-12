# All Padel

Plateforme de padel : réservation de terrains, tournois, scores et classements, communauté et actualités.
Projet annuel B3 : Axel Varoqueaux, Noah Jules, Fabio Soru.

## Démarrer

Prérequis : Node.js 26 (voir `.nvmrc`) et Docker.

```bash
cp .env.example .env
docker compose up          # front http://localhost:5173, API http://localhost:3000/allpadel-api/health
```

Sans Docker pour le code (PostgreSQL reste dans Docker) :

```bash
npm ci                     # installe aussi les hooks Git (Husky)
docker compose up -d db
DATABASE_URL=postgres://allpadel:allpadel@localhost:5432/allpadel npm run dev
```

## Commandes utiles

| Commande                | Rôle                            |
| ----------------------- | ------------------------------- |
| `npm test`              | tests unitaires (Vitest)        |
| `npm run test:coverage` | tests + couverture              |
| `npm run lint`          | ESLint + vérification des types |
| `npm run format`        | formatage Prettier              |
| `npm run build`         | build de production             |
| `npx nx graph`          | graphe des projets du monorepo  |

## Contribuer

- `develop` est la branche par défaut. `main` et `develop` sont protégées : on crée une branche depuis `develop` (`feat/KAN-13-creer-un-compte`), puis on ouvre une pull request vers `develop`. La CI (GitHub Actions) doit passer pour pouvoir fusionner.
- Messages de commit au format [Conventional Commits](https://www.conventionalcommits.org/fr/), avec la clé Jira : `feat(booking): réserver un terrain (KAN-25)`. Le hook `commit-msg` refuse les autres formats.

Architecture, conventions, workflow Git et CI/CD : voir [CLAUDE.md](CLAUDE.md).
