# syntax=docker/dockerfile:1
# Un seul Dockerfile, deux cibles :
#   docker build --target app-dev  -t allpadel:dev  .   → API + front en hot reload (via docker compose)
#   docker build --target app-prod -t allpadel:prod .   → image de production (API qui sert aussi le front compilé)

ARG NODE_VERSION=24

# ---------- Dépendances (couche mise en cache tant que les package.json ne changent pas)
FROM node:${NODE_VERSION}-alpine AS deps
WORKDIR /app
ENV NX_DAEMON=false NX_NO_CLOUD=true
COPY package.json package-lock.json ./
# Ajouter ici le package.json de chaque nouveau projet du monorepo
COPY apps/backend/package.json apps/backend/
COPY apps/frontend/package.json apps/frontend/
COPY libs/shared/contracts/package.json libs/shared/contracts/
RUN npm ci

# ---------- Développement
FROM deps AS app-dev
ENV NODE_ENV=development HOST=0.0.0.0
COPY . .
EXPOSE 3000 4200
CMD ["npx", "nx", "run-many", "-t", "serve", "-p", "backend", "frontend", "--outputStyle=stream"]

# ---------- Build
FROM deps AS build
ARG APP_VERSION=0.0.0-dev
ARG VITE_SENTRY_DSN=""
ENV VITE_APP_VERSION=${APP_VERSION} VITE_SENTRY_DSN=${VITE_SENTRY_DSN}
COPY . .
RUN npx nx run-many -t build -p backend frontend --configuration=production

# ---------- Production
FROM node:${NODE_VERSION}-alpine AS app-prod
ARG APP_VERSION=0.0.0-dev
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000 \
    APP_VERSION=${APP_VERSION} WEB_DIST_DIR=/app/web
# Dépendances de production de l'API uniquement (le code est déjà bundlé dans main.js)
COPY --from=deps /app/package.json /app/package-lock.json ./
COPY --from=deps /app/apps/backend/package.json apps/backend/
COPY --from=deps /app/apps/frontend/package.json apps/frontend/
COPY --from=deps /app/libs/shared/contracts/package.json libs/shared/contracts/
RUN npm ci --omit=dev --workspace=@allpadel/backend --include-workspace-root=false \
 && npm cache clean --force
COPY --from=build /app/apps/backend/dist/main.js ./
COPY --from=build /app/apps/frontend/dist ./web
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s \
  CMD wget -qO- http://127.0.0.1:3000/api/health || exit 1
CMD ["node", "main.js"]
