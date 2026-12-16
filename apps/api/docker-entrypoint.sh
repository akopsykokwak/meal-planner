#!/bin/sh
# Les volumes (ex. Railway sur /data) sont montés au démarrage et appartiennent à root : on
# prépare le dossier des photos en root, puis on relance l'API sous l'utilisateur `node`.
set -e

UPLOADS_DIR="${UPLOADS_DIR:-/app/uploads}"

if [ "$(id -u)" = "0" ]; then
  mkdir -p "$UPLOADS_DIR"
  chown -R node:node "$UPLOADS_DIR"
  exec setpriv --reuid=node --regid=node --init-groups env HOME=/home/node "$0" "$@"
fi

./node_modules/.bin/prisma migrate deploy
exec node dist/server.js
