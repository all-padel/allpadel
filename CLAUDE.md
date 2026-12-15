# All Padel

Projet annuel B3 (Axel Varoqueaux, Noah Jules, Fabio Soru) : une plateforme de padel qui regroupe la réservation de terrains, les tournois (poules, élimination directe, américano, mexicano, mode juge-arbitre), les scores et classements, la communauté et l'actualité.

- Backlog : Jira, projet `KAN` (https://allpadel.atlassian.net). Une partie = une epic (KAN-4 à KAN-12, KAN-56, KAN-64, KAN-76).
- Maquettes : Figma « All Padel – Maquettes ». La planche « Correspondance PrimeVue » associe les composants des maquettes à PrimeVue.
- Spécifications : livrable 1 (PDF hors dépôt).

Langue : l'interface, la documentation, les messages de commit et les commentaires sont en **français**. Les identifiants de code (classes, fonctions, variables, routes, champs JSON) sont en **anglais**.

## Commandes

Toujours passer par Nx (`npx nx …` ou les scripts npm), jamais par l'outil sous-jacent directement.

```bash
npm ci                         # installer
docker compose up              # tout dans Docker : backend (:3000), front (:5173), PostgreSQL (:5432)
docker compose up -d db        # seulement PostgreSQL, pour lancer le reste hors Docker :
npm run dev                    # backend + front (DATABASE_URL obligatoire, voir .env.example)
npm test                       # tests unitaires (Vitest) de tous les projets
npm run test:coverage          # tests + couverture (coverage/<projet>/) + total
npm run lint                   # ESLint + vérification des types
npm run format                 # Prettier
npm run build                  # build de production
npx nx test backend            # un seul projet (backend, frontend, shared-contracts)
npx nx affected -t lint test   # uniquement ce qui a changé
```

Avant de dire qu'une tâche est terminée : `npm run lint`, `npm test` et `npx nx format:check --all` doivent passer.

## Structure du monorepo

```
apps/
  backend/             API REST NestJS 12 (TypeScript, compilé avec tsc)
  frontend/            Front Vue 3 + Vite + Vue Router
libs/
  shared/contracts/    Types des requêtes/réponses REST partagés entre backend et frontend
tools/                 Scripts du dépôt (ex. résumé de couverture pour la CI)
deploy/webhook/        Webhook du VPS appelé par le job deploy-production
Dockerfile             Cibles app-dev et app-prod
docker-compose.yml     Environnement de dev (app + PostgreSQL)
.github/workflows/     CI/CD (GitHub Actions) : ci.yml, codeql.yml
```

Pour créer un nouveau projet, utiliser un générateur Nx (`npx nx g @nx/js:lib libs/<domaine>/<nom> --bundler=none --unitTestRunner=vitest`) et ajouter son `package.json` aux étapes `COPY` du `Dockerfile`.

`libs/shared/contracts` ne contient **que des types** : on l'importe avec `import type`. Une valeur exécutée à l'exécution (constante, fonction) ne doit pas y être placée sans revoir le build du backend.

## Architecture du backend (apps/backend) : clean architecture + DDD

### Bounded contexts

Un dossier par contexte dans `apps/backend/src/modules/`, aligné sur les epics Jira :

| Module       | Epic                        | Contenu                                                   |
| ------------ | --------------------------- | --------------------------------------------------------- |
| `identity`   | KAN-4 Comptes               | comptes, authentification (e-mail, Google), profil joueur |
| `social`     | KAN-5 Réseau social         | amis, signalements, notifications                         |
| `booking`    | KAN-6 Établissements        | établissements, terrains, créneaux, réservations          |
| `tournament` | KAN-7, KAN-76 Tournois      | tournois, formats, inscriptions, tableaux, juge-arbitre   |
| `ranking`    | KAN-8 Scores et classements | scores, clubs, classements                                |
| `feed`       | KAN-56 Fil communautaire    | résultats partagés, j'aime, commentaires, matchs ouverts  |
| `support`    | KAN-9 Support               | contact, FAQ                                              |
| `moderation` | KAN-10 Administration       | validation des établissements, sanctions                  |
| `messaging`  | KAN-11 Messagerie           | conversations, messages (WebSocket)                       |
| `news`       | KAN-12 Actualités           | actualités et direct (API externes)                       |

Ne créer un module que lorsqu'on attaque sa partie. Le code commun à tous les modules (kernel partagé) va dans `apps/backend/src/shared/`.

### Couches d'un module

```
modules/<contexte>/
  <contexte>.module.ts   Module NestJS du contexte : câble ports, adapters et cas d'usage.
  domain/          Entités, value objects, agrégats, événements, erreurs métier,
                   interfaces des repositories (ports). TypeScript pur.
  application/     Cas d'usage (un par fichier) et ports des services externes.
                   Orchestration : charge les agrégats, appelle le domaine, persiste.
  infrastructure/  Adapters : repositories TypeORM, e-mail, paiement, OAuth, API padel.
    persistence/   Schémas TypeORM (*.schema.ts), mappers domaine <-> ligne, repositories.
  presentation/
    http/          Contrôleurs NestJS et DTO d'entrée (class-validator) : appel du cas
                   d'usage, conversion vers les types de libs/shared/contracts.
```

**Règle de dépendance** (vérifiée par ESLint dans `apps/backend/eslint.config.mjs`) :

- `domain` et `application` sont du TypeScript pur. Ils n'importent ni NestJS (`@nestjs/*`, donc pas de `@Injectable()`), ni Express, ni TypeORM, ni Sentry, ni les bibliothèques de validation.
- `application` n'importe que `domain`, jamais `infrastructure` ni `presentation`.
- `infrastructure` peut importer `domain` et `application` (ainsi que NestJS et TypeORM), mais pas `presentation`.
- `presentation` (contrôleurs, DTO) appelle les cas d'usage.

**Injection de dépendances avec NestJS.** Les cas d'usage n'ont pas de décorateur : c'est le module du contexte qui les construit avec `useFactory`. Chaque port est identifié par un token `Symbol` déclaré à côté de son interface :

```ts
// domain/booking.repository.ts
export interface BookingRepository {
  save(booking: Booking): Promise<void>; /* … */
}
export const BOOKING_REPOSITORY = Symbol('BookingRepository');

// booking.module.ts
@Module({
  imports: [TypeOrmModule.forFeature([bookingSchema])],
  controllers: [BookingController],
  providers: [
    { provide: BOOKING_REPOSITORY, useClass: TypeOrmBookingRepository },
    {
      provide: BookCourtUseCase,
      useFactory: (bookings: BookingRepository) =>
        new BookCourtUseCase(bookings),
      inject: [BOOKING_REPOSITORY],
    },
  ],
})
export class BookingModule {}
```

Le module est ensuite ajouté aux `imports` de `apps/backend/src/app.module.ts`. Les adapters d'infrastructure (`TypeOrmBookingRepository`) peuvent utiliser `@Injectable()` et `@InjectRepository()`.

Un module n'importe pas l'intérieur d'un autre module. S'il a besoin d'un autre contexte, il déclare un port dans sa couche `application`, implémenté en `infrastructure`.

### Règles DDD

- Les règles métier vivent dans le domaine, pas dans les routeurs ni dans les repositories. Exemple : pas de double réservation d'un créneau, limites de joueurs selon le format de tournoi.
- Les invariants sont protégés par les constructeurs et les méthodes des agrégats : constructeur privé, fabrique statique `create()`, aucun setter public.
- Les value objects sont immuables, comparés par valeur (`equals`) et valident leur entrée. Exemple : `modules/identity/domain/email.value-object.ts`.
- Une règle violée lève une `DomainError` (code en `SCREAMING_SNAKE_CASE`). La présentation la traduit en HTTP 422.
- Un repository par agrégat. Son interface est dans `domain`, son implémentation dans `infrastructure`.
- La contrainte d'unicité en base reste nécessaire en complément de la règle du domaine (réservations concurrentes).

### Nommage des fichiers

`kebab-case` avec suffixe : `booking.entity.ts`, `time-slot.value-object.ts`, `booking.repository.ts` (interface), `typeorm-booking.repository.ts` (implémentation), `booking.schema.ts` (schéma TypeORM), `booking.mapper.ts`, `book-court.use-case.ts` (classe avec une méthode `execute`), `booking.controller.ts`, `book-court.dto.ts`, `booking.module.ts`. Les imports relatifs se terminent par `.js`.

## Base de données : PostgreSQL + TypeORM

- PostgreSQL 17 (service `db` de `docker compose`). Connexion par `DATABASE_URL`.
- TypeORM 1.x via `@nestjs/typeorm`, configuré dans `apps/backend/src/shared/infrastructure/database/`. `data-source.ts` contient les options communes, `database.module.ts` la connexion NestJS, et `cli-data-source.ts` sert au CLI. `entities.ts` liste les schémas, et `migrations/index.ts` les migrations.
- **Le domaine ne connaît pas TypeORM.** Pas de décorateurs `@Entity` sur les entités du domaine. La persistance est décrite par des `EntitySchema` dans `modules/<contexte>/infrastructure/persistence/<agrégat>.schema.ts`. Un mapper convertit l'agrégat du domaine en ligne et inversement. Le repository TypeORM implémente l'interface déclarée dans `domain`. ESLint interdit `typeorm` et `pg` dans `domain` et `application`.
- Nommage en base : `snake_case` (`SnakeNamingStrategy`). Les propriétés TypeScript restent en `camelCase`. Tables au singulier (`booking`, `court`). Clés primaires `uuid`. Dates en `timestamptz`.
- **Le schéma n'évolue que par migrations** : `synchronize` est désactivé et doit le rester. Une migration commitée n'est jamais modifiée : on en ajoute une nouvelle.

```bash
npx nx run backend:migration-generate --name=CreateBooking   # génère le SQL depuis les schémas (base à jour requise)
npx nx run backend:migration-create --name=SeedFormats        # migration vide, SQL écrit à la main
npx nx run backend:migration-run                              # applique les migrations en attente
npx nx run backend:migration-revert                           # annule la dernière
npx nx run backend:migration-show                             # état des migrations
npx nx run backend:migration-check                            # échoue si un schéma n'a pas sa migration
```

Après avoir généré une migration : relire le SQL, puis **l'ajouter à `migrations/index.ts`**. La liste est explicite plutôt que chargée par glob, pour que le même code fonctionne avec les sources `.ts` (CLI, tests) et le build `.js`. Le test `migrations/index.spec.ts` échoue si une migration n'est pas listée. Ces commandes lisent `DATABASE_URL` : en local, avec `docker compose`, utiliser `postgres://allpadel:allpadel@localhost:5432/allpadel`.

Au démarrage, le backend applique les migrations en attente si `RUN_MIGRATIONS=true` (valeur par défaut en production et dans `docker compose`). `DATABASE_URL` est obligatoire, sauf pour les tests unitaires.

## Validation

Deux bibliothèques, chacune avec un rôle précis :

- **Joi valide la configuration** (`apps/backend/src/config/env.ts`). Le schéma est branché sur `ConfigModule` (`@nestjs/config`). Toute nouvelle variable d'environnement est ajoutée au schéma Joi, à l'interface `Env` et à `.env.example`. On la lit avec `ConfigService<Env, true>`, par exemple `config.get('port', { infer: true })`, et jamais avec `process.env` directement. Le backend refuse de démarrer si la configuration est invalide, et le message liste toutes les erreurs.
- **class-validator et class-transformer valident les requêtes HTTP.** Chaque entrée (body, query, params) est décrite par une classe DTO dans `modules/<contexte>/presentation/http/dto/<action>.dto.ts`. Le `ValidationPipe` global (`shared/presentation/http/request-validation.exception.ts`, branché par `configureApp`) l'applique automatiquement :

```ts
@Post()
async book(@Body() dto: BookCourtDto): Promise<BookingResponse> { // dto est une instance validée
  return toBookingResponse(await this.bookCourt.execute(dto));
}
```

Règles :

- Les champs non déclarés dans le DTO sont refusés (`whitelist` + `forbidNonWhitelisted`). Une requête invalide reçoit une 400 `VALIDATION_ERROR`, avec le chemin de chaque champ en défaut.
- Il faut toujours écrire le type explicitement : `@ValidateNested()` + `@Type(() => PlayerDto)` pour un objet imbriqué, `@Type(() => Number)` ou `@Type(() => Date)` pour convertir une valeur de query string. `enableImplicitConversion` reste désactivé : `"1"` ne doit pas devenir `true` en silence.
- Les DTO ne servent qu'à la validation de forme (types, formats, bornes). Les règles métier restent dans le domaine. Exemple : un e-mail syntaxiquement valide est vérifié par le DTO, alors qu'un créneau déjà réservé est une règle du domaine.
- Les décorateurs sont réservés aux DTO de la couche présentation. ESLint interdit `joi`, `class-validator` et `class-transformer` dans `domain` et `application`.

## Healthcheck

- `GET /allpadel-api/health/live` vérifie seulement que le processus répond (200).
- `GET /allpadel-api/health` suit le format de `@nestjs/terminus`. `details.database` donne l'état de PostgreSQL (ping, 2 s max), et `details.app` la version et l'uptime. Il répond 503 si une dépendance est indisponible. Le `HEALTHCHECK` de l'image de prod, celui de `docker compose` et la vérification après déploiement en CI (`PRODUCTION_URL`) l'utilisent.
- Pour surveiller une nouvelle dépendance (e-mail, API padel…), ajouter un indicateur dans `modules/health/presentation/http/health.controller.ts`. On peut utiliser un indicateur fourni par Terminus (`HttpHealthIndicator`…) ou `HealthIndicatorService.check('<nom>')`.

## Conventions REST

- Toutes les routes sont sous `/allpadel-api`. Ressources au pluriel en `kebab-case` : `/allpadel-api/courts`, `/allpadel-api/tournaments/:tournamentId/registrations`.
- Méthodes : `GET` lecture, `POST` création (201 + ressource), `PATCH` modification partielle, `PUT` remplacement, `DELETE` suppression (204).
- Codes : 400 entrée invalide, 401 non authentifié, 403 interdit, 404 introuvable, 409 conflit (créneau déjà pris), 422 règle métier violée, 500 erreur interne.
- Les erreurs ont toujours la forme `ApiErrorResponse` : `{ "error": { "code": "...", "message": "...", "details"?: [...] } }`. `details` liste les champs refusés pour `VALIDATION_ERROR`.
- Champs JSON en `camelCase`, dates en ISO 8601 UTC.
- Les types de chaque requête et réponse sont déclarés dans `libs/shared/contracts` et utilisés des deux côtés.
- Listes paginées : `?page=&pageSize=`.

## Front (apps/frontend)

- Le code est rangé par fonctionnalité : `src/features/<contexte>/` (composants, vues, appels API). Le code transverse va dans `src/shared/`.
- Les appels HTTP passent par `src/shared/api/http-client.ts`. En dev, Vite relaie `/allpadel-api` vers l'API. En prod, le front et l'API sont servis depuis la même origine.
- Les textes de l'interface sont des labels vue-i18n déclarés dans `src/shared/i18n/locales/fr.ts` (voir ci-dessous).
- Les couleurs du site sont des variables CSS déclarées dans `src/shared/styles/theme.css` (voir ci-dessous).
- Les écrans suivent les maquettes Figma. Les composants d'interface viennent de **PrimeVue** (voir ci-dessous).

### Composants : PrimeVue

- PrimeVue fournit les composants d'interface (`Button`, `Tag`, `SelectButton`, `Divider`, plus tard `InputText`, `Dialog`, `DataTable`…). **On ne recode pas à la main un composant que PrimeVue fournit.** Seules la mise en page des écrans et les vues sans équivalent (ex. grille des créneaux) restent faites main.
- Le plugin est branché **une seule fois** dans `main.ts` (`app.use(PrimeVue, { theme })`), en mode clair uniquement.
- Le thème est un preset dans `src/shared/ui/primevue-preset.ts` : il part d'Aura et remplace ses valeurs par les variables de `theme.css` (couleur principale = `--color-gold`, boutons arrondis…). Pour changer l'apparence de **tous** les composants d'un type, on modifie le preset, pas chaque écran. Doc des tokens : https://primevue.org/theming/styled/
- Dans un composant, on importe uniquement ce qu'on utilise (le reste n'est pas inclus dans le build) :

```vue
<script setup lang="ts">
import Button from 'primevue/button';
</script>

<template>
  <!-- lien de navigation avec le style d'un bouton -->
  <Button as="router-link" to="/login" :label="$t('common.login')" />
  <!-- variantes : severity="contrast" (noir), size="small", variant="text" -->
  <Button severity="contrast" :label="$t('…')" @click="…" />
</template>
```

- Ajustement ponctuel d'un composant pour un écran : style `scoped` avec `:deep(.p-…)` (ex. les jours du planning, un `SelectButton` présenté en onglets).
- Dans les tests de composants : `global: { plugins: [...appPlugins] }` (`src/test/plugins.ts`, qui contient router, i18n et PrimeVue).

### Textes de l'interface (vue-i18n)

- **Aucun texte affiché en dur** dans les composants (titres, boutons, `aria-label`, messages) : tout passe par vue-i18n.
- Les labels sont centralisés dans `src/shared/i18n/locales/fr.ts`, rangés par zone : `common` (réutilisés partout), `layout` (en-tête, pied de page), puis un bloc par page ou fonctionnalité (`home.visitor…`).
- L'instance est créée dans `src/shared/i18n/index.ts` (Composition API, `legacy: false`, locale `fr`) et branchée **une seule fois** dans `main.ts` (`app.use(i18n)`). Rien à importer dans les composants pour le template.

```vue
<template>
  <h1>{{ $t('home.visitor.hero.title') }}</h1>
  <button :aria-label="$t('layout.header.search')"></button>
  <!-- variable : '{price} € par joueur' -->
  <p>{{ $t('home.visitor.booking.price', { price: 14 }) }}</p>
  <!-- pluriel : 'aucune place | {n} place | {n} places' -->
  <p>{{ $t('home.visitor.tournaments.places', count) }}</p>
  <!-- liste : $tm pour récupérer le tableau, $rt pour chaque élément -->
  <li v-for="(f, i) in $tm('home.visitor.audience.club.features')" :key="i">
    {{ $rt(f) }}
  </li>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n';
const { t } = useI18n(); // dans le <script>, pour un computed par exemple
</script>
```

- Les données qui viendront de l'API (noms de tournois, clubs…) ne sont pas des labels : elles restent dans les données.
- Dans les messages, les caractères `@ { } | $` sont réservés : les échapper (`{'@'}`).
- Dans les tests de composants, utiliser `global: { plugins: [...appPlugins] }` (voir PrimeVue ci-dessus).

### Thème et couleurs

- `src/shared/styles/theme.css` déclare toutes les couleurs du site comme variables CSS sur `:root`. Elles reprennent les variables du Figma. Les noms sont en anglais, avec le nom Figma en commentaire (`--color-gold` ↔ `or`).
- Le thème est importé **une seule fois**, en tête de `src/styles.css` (`@import './shared/styles/theme.css';`), lui-même importé par `main.ts`. Les variables sont donc disponibles partout, sans import dans les composants.
- **Aucune couleur en dur** (`#b79456`, `rgb(...)`) dans les composants : on utilise toujours une variable.

```vue
<style scoped>
.button {
  background-color: var(--color-gold);
  color: var(--color-white);
  border: 1px solid var(--color-border);
}
</style>
```

- Pour une nouvelle couleur : l'ajouter d'abord dans le Figma, puis dans `theme.css` avec le même principe de nommage.

## Tests

- Vitest partout. Les fichiers `*.spec.ts` sont placés à côté du code testé.
- Domaine : tests unitaires purs, sans mock, sur chaque règle métier.
- Cas d'usage : repositories en mémoire (fakes écrits à la main), pas de base de données.
- Repositories TypeORM : tests d'intégration sur un vrai PostgreSQL. Leur mise en place (service PostgreSQL dans le job `test`) reste à faire avec le premier repository.
- HTTP : module de test NestJS (`Test.createTestingModule`) + `configureApp` + `supertest`, en remplaçant les adapters par des fakes avec `overrideProvider`. Voir `shared/presentation/http/configure-app.spec.ts` et `modules/health/presentation/http/health.controller.spec.ts`.
- Front : `@vue/test-utils` et `fetch` simulé.
- Toute nouvelle règle métier ou tout bug corrigé s'accompagne d'un test. La couverture est publiée par la CI (résumé du job `test` et Sonar).

## Git et versions

- `main` : production. Chaque merge déclenche une release `vX.Y.Z` et le déploiement.
- `develop` : intégration. Chaque merge déclenche une release candidate `vX.Y.Z-rc.N`.
- `develop` est la branche par défaut. `main` et `develop` sont **protégées** : aucun push direct, tout passe par une pull request, et la CI doit être verte pour fusionner.
- Branches de travail créées depuis `develop` : `feat/KAN-13-creer-un-compte`, `fix/KAN-25-double-reservation`. Pull request vers `develop`.
- Le passage en production se fait par une pull request `develop` → `main`, fusionnée **avec un commit de merge** (pas de squash), pour que semantic-release retrouve les tags rc.
- Hooks Git (Husky, installés par `npm ci`) : `pre-commit` formate les fichiers indexés avec Prettier (lint-staged), `commit-msg` refuse un message non conforme (commitlint).
- Les commits suivent **Conventional Commits** (vérifié par commitlint en local et en CI), avec la clé Jira dans le scope ou le corps : `feat(booking): réserver un terrain (KAN-25)`. `feat` donne une version mineure, `fix` et `perf` une version de correctif, `BREAKING CHANGE:` une version majeure. `chore`, `docs`, `test`, `refactor` et `ci` ne créent pas de version.
- Ne jamais créer ou modifier un tag à la main : semantic-release s'en charge.

## CI/CD (GitHub Actions, `.github/workflows/`)

`ci.yml` tourne sur chaque pull request vers `develop` ou `main` et sur chaque push sur ces branches :

| Étape    | Jobs                                                                                            |
| -------- | ----------------------------------------------------------------------------------------------- |
| validate | `commitlint` (PR), `lint` (Prettier, ESLint, types)                                             |
| test     | `test` (Vitest + couverture), `migrations` (PostgreSQL : run + check), `npm-audit`              |
| quality  | `sonar` (si le secret `SONAR_TOKEN` est défini, quality gate bloquante)                         |
| release  | `release` : semantic-release sur `main` et `develop` (tag + release GitHub)                     |
| build    | `docker-build-check` (PR), `docker-publish` (image `app-prod` sur `ghcr.io/all-padel/allpadel`) |
| scan     | `container-scan` (Trivy, bloque sur une vulnérabilité critique)                                 |
| deploy   | `deploy-production` (main, si la variable `PRODUCTION_URL` est définie), `sentry-release`       |

- `codeql.yml` : analyse de sécurité du code (CodeQL) sur les PR, les pushes et chaque lundi.
- Secret scanning et push protection de GitHub sont activés : un push contenant un secret connu est refusé.
- Les jobs `commitlint`, `lint`, `test`, `migrations`, `npm-audit`, `docker-build-check` et `analyze` (CodeQL) sont **obligatoires** pour fusionner dans `develop` et `main`.
- Les actions tierces (hors `actions/*` et `github/*`) sont épinglées par SHA de commit.
- Les secrets et variables à définir sont listés en tête de `ci.yml`.

## Docker et environnement

- `docker compose up` : cible `app-dev` (Nx serve du backend et du front, avec hot reload grâce au volume monté) et PostgreSQL 17.
- Node 26 partout (`.nvmrc`, `engines`), images `node:26-alpine3.23`.
- `docker build --target app-prod .` : image de production qui contient le backend compilé et sert le front compilé (`WEB_DIST_DIR`). Healthcheck sur `/allpadel-api/health`.
- **L'image de prod doit rester la plus légère possible** : Alpine 3.23 nu + le seul binaire Node (ni npm ni yarn), les dépendances de production du backend élaguées (sourcemaps, typages, docs, CLI Sentry) et le code compilé. Ne rien y ajouter qui ne sert pas à l'exécution. Une nouvelle dépendance lourde du backend se justifie.
- Build rapide : les manifestes (`package.json`, `package-lock.json`) sont copiés avant le code, donc l'installation des dépendances reste en cache tant qu'ils ne changent pas. En CI, le cache de build Docker est stocké dans le cache GitHub Actions (`type=gha`).
- Variables : voir `.env.example`. `.env` n'est jamais commité. Sentry est désactivé tant que `SENTRY_DSN` / `VITE_SENTRY_DSN` sont vides.

## À décider

- ~~Hébergement de la production~~ : décidé, VPS du projet (Docker + Nginx). `DEPLOY_WEBHOOK_URL` vise le webhook `deploy/webhook/` du VPS, qui tire l'image `ghcr.io/all-padel/allpadel:latest` et redémarre l'API. Procédure et retour arrière : `README.md`, « Déploiement en production ».
