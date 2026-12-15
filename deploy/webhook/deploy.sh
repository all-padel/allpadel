#!/bin/sh
# Appelé par le webhook : tire la dernière image de l'API et la redémarre.
# Les migrations s'appliquent au démarrage de l'API (RUN_MIGRATIONS=true).
set -eu
cd "${DEPLOY_DIR:-/opt/allpadel/production}"
service="${APP_SERVICE:-app}"
compose="docker compose -f ${COMPOSE_FILE_NAME:-docker-compose.production.yml}"
$compose pull "$service"
$compose up -d --no-deps "$service"
docker image prune -f
