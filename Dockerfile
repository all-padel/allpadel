# syntax=docker/dockerfile:1
# Un seul Dockerfile, deux cibles :
#   docker build --target app-dev  -t allpadel:dev  .   → backend + front en hot reload (via docker compose)
#   docker build --target app-prod -t allpadel:prod .   → image de production (backend qui sert aussi le front)
#
# Image de prod la plus légère possible : elle ne contient que Node, les dépendances de production
# du backend et le code compilé (ni sources, ni outils de build, ni dépendances de dev).
# Build rapide : cache npm partagé entre les builds (BuildKit), couches de dépendances réutilisées
# tant que les package.json ne changent pas, et dépendances de prod installées en parallèle du build.

ARG NODE_IMAGE=node:26-alpine3.23
ARG ALPINE_IMAGE=alpine:3.23

# ---------- Base commune
FROM ${NODE_IMAGE} AS base
WORKDIR /app
ENV NX_DAEMON=false NX_NO_CLOUD=true
# Seuls les manifestes : la couche d'installation reste en cache tant qu'ils ne changent pas.
# Ajouter ici le package.json de chaque nouveau projet du monorepo.
COPY package.json package-lock.json ./
COPY apps/backend/package.json apps/backend/
COPY apps/frontend/package.json apps/frontend/
COPY libs/shared/contracts/package.json libs/shared/contracts/

# ---------- Toutes les dépendances (dev + build)
FROM base AS deps
RUN --mount=type=cache,target=/root/.npm \
    npm ci --no-audit --no-fund --ignore-scripts

# ---------- Développement
FROM deps AS app-dev
ENV NODE_ENV=development HOST=0.0.0.0
COPY . .
EXPOSE 3000 5173
CMD ["npx", "nx", "run-many", "-t", "serve", "-p", "backend", "frontend", "--outputStyle=stream"]

# ---------- Build du backend (tsc) et du front (Vite)
FROM deps AS build
ARG APP_VERSION=0.0.0-dev
ARG VITE_SENTRY_DSN=""
ENV VITE_APP_VERSION=${APP_VERSION} VITE_SENTRY_DSN=${VITE_SENTRY_DSN}
COPY . .
RUN npx nx run-many -t build -p backend frontend --skip-nx-cache \
 && rm -f apps/backend/dist/*.tsbuildinfo apps/backend/dist/package.json \
 && find apps/backend/dist -name '*.map' -delete

# ---------- Dépendances de production du backend uniquement (en parallèle du build)
FROM base AS prod-deps
RUN --mount=type=cache,target=/root/.npm \
    npm ci --omit=dev --workspace=@allpadel/backend --include-workspace-root=false \
      --no-audit --no-fund --ignore-scripts \
# Allègement : copie ESM pour navigateur de TypeORM, CLI de Sentry et son parseur (servent à
# l'envoi des sourcemaps au build, pas à l'exécution), sourcemaps, typages et docs.
 && rm -rf node_modules/@allpadel node_modules/.package-lock.json node_modules/typeorm/browser \
      node_modules/sentry node_modules/oxc-parser node_modules/@oxc-parser \
 && find node_modules -type f \( -name '*.map' -o -name '*.d.ts' -o -name '*.d.?ts' \
      -o -iname '*.md' -o -iname 'CHANGELOG*' \) -delete

# ---------- Runtime Node seul (sans npm, yarn ni en-têtes C)
FROM ${NODE_IMAGE} AS node-runtime

# ---------- Production : Alpine nu + binaire Node, sans npm
FROM ${ALPINE_IMAGE} AS app-prod
ARG APP_VERSION=0.0.0-dev
RUN apk add --no-cache libstdc++ libatomic \
 && addgroup -g 1000 node && adduser -u 1000 -G node -s /bin/sh -D node
COPY --from=node-runtime /usr/local/bin/node /usr/local/bin/node
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000 \
    APP_VERSION=${APP_VERSION} WEB_DIST_DIR=/app/web
COPY --from=prod-deps --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/apps/backend/dist ./
COPY --from=build --chown=node:node /app/apps/frontend/dist ./web
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s \
  CMD wget -qO- http://127.0.0.1:3000/allpadel-api/health || exit 1
CMD ["node", "main.js"]
