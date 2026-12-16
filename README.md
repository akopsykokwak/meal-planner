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
- Docker (pour PostgreSQL en local), ou un PostgreSQL 16 déjà installé

## Installation

```bash
pnpm install
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
```

## Base de données

PostgreSQL, lancé via Docker (bases `miam` pour le dev et `miam_test` pour les tests) :

```bash
docker compose up -d               # démarre PostgreSQL sur localhost:5432
pnpm --filter api prisma:migrate   # applique les migrations
pnpm --filter api prisma:seed      # compte de démo + recettes + semaine d'exemple
pnpm --filter api prisma:studio    # explorateur de données
```

Le seed crée le compte **`demo@miam.local` / `miam1234`**. Il ne recrée que ce compte et ne
touche pas aux comptes créés via l'inscription.

## Lancer l'application

```bash
pnpm dev          # build packages/shared, puis front + API + watch de shared en parallèle
                   # (http://localhost:3000, http://localhost:4000)
```

`pnpm dev:web` / `pnpm dev:api` lancent un seul des deux serveurs (suppose que
`packages/shared` a déjà été buildé au moins une fois — `pnpm --filter shared build`).

Toutes les pages exigent d'être connecté : `/connexion` pour se connecter, `/inscription`
pour créer un compte. Chaque compte ne voit que ses propres recettes, tags, planning et liste
de courses.

## Variables d'environnement

| Fichier | Variable | Rôle |
|---|---|---|
| `apps/api/.env` | `DATABASE_URL` | URL de connexion PostgreSQL |
| `apps/api/.env` | `PORT` | Port du serveur API (défaut 4000) |
| `apps/api/.env` | `WEB_ORIGIN` | Origine autorisée en CORS (front) |
| `apps/web/.env.local` | `NEXT_PUBLIC_API_URL` | URL de base de l'API appelée par le front |

## Tests, lint, build

```bash
pnpm lint
pnpm test         # PostgreSQL doit tourner (base miam_test)
pnpm build
```

## Fonctionnalités

- **Comptes** : inscription et connexion par email + mot de passe, session persistante
  (30 jours), déconnexion. Données privées par compte.
- **Profil** (`/profil`) : pseudo, avatar (photo recadrable ou emoji sur fond de couleur),
  foyer Solo / Duo / Famille (portions par défaut et multiplicateur proposé au planning),
  premier jour de semaine (lundi ou dimanche), types de repas affichés, changement d'email et
  de mot de passe, suppression du compte.
- **Recettes** : CRUD complet (ingrédients, étapes, tags créables, type de repas, photo
  optionnelle), liste avec recherche et filtres.
- **Planning** : calendrier hebdomadaire sur la page d'accueil, glisser-déposer (avec
  alternative clavier) ou sélection via modale, plusieurs repas par case, multiplicateur de
  portions. Version mobile dédiée (sélecteur de jours, bottom sheet).
- **Liste de courses** : ingrédients de la semaine agrégés automatiquement, cases à cocher
  persistées, suit la semaine affichée dans le planning.
- **Statistiques** : cartes au-dessus du planning — nombre de repas, part végétarienne, fait
  maison et rapide (selon la couleur des tags), pourcentage de la semaine planifié.
- **Notifications** : cloche avec pastille des non lues — repas du jour, repas restant à
  planifier cette semaine, rappel pour préparer la semaine suivante. Désactivables par type
  dans le profil.

Mise en production : site sur Vercel, API et PostgreSQL sur Railway — voir
[`docs/deploiement.md`](docs/deploiement.md).

## État du projet

V1 complète, plus les comptes utilisateurs, le profil, les statistiques, les notifications et PostgreSQL (voir `CLAUDE.md`). 165 tests
automatisés (logique partagée, API, composants front).
