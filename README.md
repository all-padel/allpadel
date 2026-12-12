# All Padel

Plateforme de padel : réservation de terrains, tournois, scores et classements, communauté et actualités.
Projet annuel B3 : Axel Varoqueaux, Noah Jules, Fabio Soru.

## Démarrer

Prérequis : Node.js 24 et Docker.

```bash
cp .env.example .env
docker compose up          # front http://localhost:4200, API http://localhost:3000/api/health
```

Sans Docker :

```bash
npm ci
npm run dev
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

Architecture, conventions, workflow Git et CI/CD : voir [CLAUDE.md](CLAUDE.md).
