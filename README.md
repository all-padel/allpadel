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

## Déploiement en production

La production tourne sur le VPS du projet (Docker), dans `/opt/allpadel/production`.

### Fonctionnement

1. Une pull request `develop` → `main` est fusionnée.
2. La CI publie la release `X.Y.Z` et l'image `ghcr.io/all-padel/allpadel` (tags `X.Y.Z` et `latest`), puis la scanne (Trivy).
3. Le job `deploy-production` appelle le webhook du VPS (`DEPLOY_WEBHOOK_URL`).
4. Le webhook (`deploy/webhook/`) lance `docker compose pull app` puis `docker compose up -d app` : l'API redémarre sur la nouvelle image et applique ses migrations.
5. La CI interroge `PRODUCTION_URL/allpadel-api/health` jusqu'à voir la version `X.Y.Z` (5 min max). Sinon, le job échoue.

### Mise en place (une seule fois)

Sur le VPS, la stack de production (`docker-compose.production.yml`) doit contenir, en plus de l'API et de PostgreSQL :

```yaml
webhook:
  build: ./deploy/webhook
  container_name: allpadel-prod-webhook
  restart: unless-stopped
  environment:
    DEPLOY_WEBHOOK_TOKEN: ${DEPLOY_WEBHOOK_TOKEN:?à définir dans .env}
  volumes:
    - /var/run/docker.sock:/var/run/docker.sock
    # même chemin que sur l'hôte, pour que docker compose retrouve le projet et son .env
    - /opt/allpadel/production:/opt/allpadel/production
    # identifiants ghcr.io : l'image est privée
    - ${GHCR_DOCKER_CONFIG:-/home/ubuntu/.docker/config.json}:/root/.docker/config.json:ro
  networks:
    - nginx-public
```

- L'image `ghcr.io/all-padel/allpadel` est privée : sur le VPS, `docker login ghcr.io -u <user> --password-stdin` avec un jeton GitHub (classic) limité à `read:packages`. Le webhook lit ces identifiants (`/home/ubuntu/.docker/config.json`, ou `GHCR_DOCKER_CONFIG` dans `.env` si le login a été fait avec un autre utilisateur). À refaire quand le jeton expire.
- L'API utilise l'image publiée (`image: ghcr.io/all-padel/allpadel:${ALLPADEL_TAG:-latest}`), pas un `build`. Le service s'appelle `app` (sinon, définir `APP_SERVICE` sur le webhook).
- Base PostgreSQL de production distincte de celle de développement. `DATABASE_URL`, `SENTRY_DSN` et `DEPLOY_WEBHOOK_TOKEN` (`openssl rand -hex 32`) sont dans `/opt/allpadel/production/.env` (`chmod 600`), jamais dans le dépôt.
- Nginx relaie le webhook, sans journaliser l'URL (elle contient le jeton) :

```nginx
location = /hooks/deploy {
    access_log off;
    set $webhook allpadel-prod-webhook;  # résolu à la requête : Nginx démarre même sans le webhook
    proxy_pass http://$webhook:9000;
}
```

- Dans GitHub (Settings > Secrets and variables > Actions) :
  - secret `DEPLOY_WEBHOOK_URL` = `https://<domaine>/hooks/deploy?token=<DEPLOY_WEBHOOK_TOKEN>` ;
  - variable `PRODUCTION_URL` = `https://<domaine>` (elle active le job `deploy-production`).

Test manuel du webhook : `curl -fsS -X POST "<DEPLOY_WEBHOOK_URL>"`.

### Revenir à une version précédente

Sur le VPS, dans `/opt/allpadel/production` :

```bash
ALLPADEL_TAG=1.3.0 docker compose -f docker-compose.production.yml up -d app   # une version publiée (voir les releases GitHub)
```

Pour la garder lors des prochains redémarrages, mettre `ALLPADEL_TAG=1.3.0` dans `.env`, et le remettre à `latest` une fois le correctif livré (sinon le webhook redéploie la version figée). Les migrations ne sont pas annulées automatiquement : si la version fautive en a ajouté une, l'annuler d'abord (`npx nx run backend:migration-revert` lancé depuis un poste avec `DATABASE_URL` vers la base de prod, ou le SQL `down` de la migration), puis revenir à l'image précédente.

## Contribuer

- `develop` est la branche par défaut. `main` et `develop` sont protégées : on crée une branche depuis `develop` (`feat/KAN-13-creer-un-compte`), puis on ouvre une pull request vers `develop`. La CI (GitHub Actions) doit passer pour pouvoir fusionner.
- Messages de commit au format [Conventional Commits](https://www.conventionalcommits.org/fr/), avec la clé Jira : `feat(booking): réserver un terrain (KAN-25)`. Le hook `commit-msg` refuse les autres formats.

Architecture, conventions, workflow Git et CI/CD : voir [CLAUDE.md](CLAUDE.md).
