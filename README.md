# Miam Planner

Application personnelle de planification de repas : saisir ses recettes, les placer dans un
calendrier hebdomadaire (glisser-déposer ou sélection), et générer automatiquement la liste
de courses de la semaine. Interface entièrement en français, responsive (bureau et mobile).
Voir [`CLAUDE.md`](CLAUDE.md) pour l'architecture détaillée et
[`docs/Miam_Planner.pdf`](docs/Miam_Planner.pdf) pour la maquette d'origine.

## Structure du projet

```
apps/web/        Next.js (App Router) — front, port 3000
apps/api/         Fastify + Prisma — API REST, port 4000
packages/shared/  Code partagé (schémas Zod, utilitaires)
docs/             Maquette et documentation
```

## Prérequis

- Node.js ≥ 20
- pnpm (`corepack enable` si la commande `pnpm` est absente)

## Installation

```bash
pnpm install
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
```

## Base de données

SQLite en local (fichier `apps/api/prisma/dev.db`, créé automatiquement).

```bash
pnpm --filter api prisma:migrate   # applique les migrations
pnpm --filter api prisma:seed      # jeu de données de démo (recettes + semaine d'exemple)
pnpm --filter api prisma:studio    # explorateur de données
```

## Lancer l'application

```bash
pnpm dev          # build packages/shared, puis front + API + watch de shared en parallèle
                   # (http://localhost:3000, http://localhost:4000)
```

`pnpm dev:web` / `pnpm dev:api` lancent un seul des deux serveurs (suppose que
`packages/shared` a déjà été buildé au moins une fois — `pnpm --filter shared build`).

## Variables d'environnement

| Fichier | Variable | Rôle |
|---|---|---|
| `apps/api/.env` | `DATABASE_URL` | Chemin du fichier SQLite |
| `apps/api/.env` | `PORT` | Port du serveur API (défaut 4000) |
| `apps/api/.env` | `WEB_ORIGIN` | Origine autorisée en CORS (front) |
| `apps/web/.env.local` | `NEXT_PUBLIC_API_URL` | URL de base de l'API appelée par le front |

## Tests, lint, build

```bash
pnpm lint
pnpm test
pnpm build
```

## Fonctionnalités (v1)

- **Recettes** : CRUD complet (ingrédients, étapes, tags créables, type de repas, photo
  optionnelle), liste avec recherche et filtres.
- **Planning** : calendrier hebdomadaire sur la page d'accueil, glisser-déposer (avec
  alternative clavier) ou sélection via modale, plusieurs repas par case, multiplicateur de
  portions. Version mobile dédiée (sélecteur de jours, bottom sheet).
- **Liste de courses** : ingrédients de la semaine agrégés automatiquement, cases à cocher
  persistées, suit la semaine affichée dans le planning.

Comptes utilisateurs, profils, statistiques et notifications sont hors périmètre v1 — voir
`CLAUDE.md` pour le détail et le chemin d'évolution prévu.

## État du projet

V1 complète (voir le détail étape par étape dans `CLAUDE.md`). 62 tests automatisés
(logique partagée, API, composants front).
