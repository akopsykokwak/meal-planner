# Image de production de l'API. À construire depuis la racine du dépôt (monorepo pnpm) :
#   docker build -f apps/api/Dockerfile -t miam-api .

FROM node:22-bookworm-slim AS base
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*
RUN corepack enable
WORKDIR /repo

FROM base AS build
COPY . .
RUN pnpm install --frozen-lockfile --filter api...
RUN pnpm --filter shared build \
  && pnpm --filter api exec prisma generate \
  && pnpm --filter api build
# Copie autonome de l'API et de ses dépendances de production (dont `shared` compilé).
RUN pnpm --filter api deploy --prod --legacy /prod/api \
  && cd /prod/api && ./node_modules/.bin/prisma generate

FROM base AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /prod/api ./
RUN mkdir -p /data/uploads && chown -R node:node /data /app
USER node
EXPOSE 4000
CMD ["sh", "-c", "./node_modules/.bin/prisma migrate deploy && node dist/server.js"]
