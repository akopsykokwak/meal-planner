# Miam Planner

## Présentation

Application personnelle (un seul utilisateur) de planification de repas, en français :
saisir des recettes, les placer dans un calendrier hebdomadaire affiché en page d'accueil,
générer automatiquement la liste de courses de la semaine. **V1 complète** (11 étapes de
construction, chacune testée — voir README pour le détail des fonctionnalités).

**Périmètre v1** : CRUD recettes (ingrédients, étapes, tags, type de repas, photo optionnelle),
calendrier hebdomadaire avec glisser-déposer et sélection via modale/bottom sheet, plusieurs
repas par case avec multiplicateur de portions, liste de courses agrégée avec cases à cocher
persistées, version mobile (390px) avec sélecteur de jours et nav basse.

**Hors périmètre v1 (prévu plus tard, ne pas implémenter sans demander)** :
- Authentification et comptes utilisateurs
- Profils Famille / Solo / Duo
- Cartes de statistiques de la semaine (repas, végét., maison, rapides, % planifié)
- Cloche de notifications
- Déploiement

Maquette de référence : [`docs/Miam_Planner.pdf`](docs/Miam_Planner.pdf) (bureau 1280px, mobile 390px).

## Architecture

Monorepo pnpm workspaces :

```
apps/web/       Next.js (App Router), React, Tailwind — front
apps/api/        Fastify + Prisma — API REST
packages/shared/ Schémas Zod, utilitaires date/semaine, agrégation liste de courses (code pur, testable)
                 Compilé en JS (dist/) — voir Pièges connus, nécessite `pnpm --filter shared build`
                 avant web/api (fait automatiquement par `pnpm dev` et `pnpm build` à la racine).
```

Communication : le front appelle l'API REST via `apps/web/lib/api-client.ts`
(`NEXT_PUBLIC_API_URL`, défaut `http://localhost:4000`). Pas de Server Actions côté front
vers l'API (API externe, séparée). CORS ouvert sur `WEB_ORIGIN` côté API.

## Stack et versions

- Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS v4
- Fastify 5, Prisma 6 (SQLite en dev — schéma portable vers PostgreSQL, voir plus bas)
- Validation : Zod (schémas partagés front/API dans `packages/shared`)
- Formulaires : React Hook Form (`useFieldArray` pour ingrédients/étapes)
- Data fetching front : TanStack Query
- Drag-and-drop : dnd-kit (`@dnd-kit/core` + `@dnd-kit/utilities`), `PointerSensor` +
  `KeyboardSensor` → alternative clavier native (Espace pour saisir, flèches pour déplacer,
  Espace pour déposer, Échap pour annuler)
- Tests : Vitest (+ Fastify `.inject()` pour l'API), React Testing Library pour quelques composants
- Gestionnaire de paquets : pnpm (`corepack enable` si absent)

## Commandes

```bash
pnpm install              # à la racine, installe tout le workspace
pnpm dev                  # build shared, puis lance shared (watch) + web (:3000) + api (:4000)
pnpm dev:web / pnpm dev:api  # un seul process (suppose shared déjà buildé une fois)

# Base de données (dans apps/api, ou pnpm --filter api <script>)
pnpm --filter api prisma:generate
pnpm --filter api prisma:migrate   # migration dev
pnpm --filter api prisma:seed      # jeu de données de démo
pnpm --filter api prisma:studio

pnpm lint                 # lint de tous les workspaces
pnpm test                 # tests de tous les workspaces
pnpm build                # build shared, puis web, puis api
pnpm format                # prettier --write
```

Variables d'environnement : voir `apps/api/.env.example` (`DATABASE_URL`, `PORT`, `WEB_ORIGIN`)
et `apps/web/.env.example` (`NEXT_PUBLIC_API_URL`).

## Modèle de données

Schéma complet : `apps/api/prisma/schema.prisma`. Seed : `apps/api/prisma/seed.ts` (21
recettes variées, 5 tags de base, planning de démonstration sur la semaine courante au moment
du seed — calculé dynamiquement, pas de dates figées).

`DATABASE_URL` est résolu **relativement au dossier `prisma/`** (où vit `schema.prisma`), pas
à la racine de `apps/api` : `file:./dev.db` place le fichier dans `apps/api/prisma/dev.db`.

Règles métier clés :
- **Dates** stockées en `String "YYYY-MM-DD"` (pas de `DateTime`) pour éviter les bugs de
  fuseau horaire sur un planning "jour civil".
- **Plusieurs repas par case** : pas de contrainte d'unicité sur `(date, mealType)` dans
  `PlannedMeal` — une case peut empiler plusieurs recettes.
- **Multiplicateur de portions** : `PlannedMeal.multiplier` (défaut 1) multiplie les quantités
  d'ingrédients de la recette dans la liste de courses.
- **Agrégation liste de courses** : fonction pure `aggregateShoppingList`
  (`packages/shared/src/shopping-list/aggregate.ts`, testée), regroupe par nom d'ingrédient
  normalisé (trim + minuscule) + unité normalisée, multiplie par `PlannedMeal.multiplier`
  avant de sommer, arrondit à 2 décimales. Nom affiché = normalisé + première lettre
  capitalisée (déterministe, ne dépend pas de l'ordre des recettes). Pas de conversion
  d'unité automatique : "200 g" et "0.2 kg" restent deux lignes (limitation connue).
- **Cases cochées** persistées en base (`ShoppingListItemCheck`, clé
  `weekStart + ingrédient + unité`, tous deux normalisés côté API avant upsert), pas en
  `localStorage`. Front : mise à jour optimiste (`hooks/useShoppingList.ts`) pour un retour
  instantané au clic, rollback sur erreur.
- **Suppression d'une recette** planifiée : cascade sur `PlannedMeal` (confirmée côté front).
- **Calcul de semaine** : utilitaires purs dans `packages/shared/src/date/week.ts`
  (`getWeekStart`, `getWeekDates`, `addWeeks`, `formatWeekRangeFr`, …), testés et utilisés à
  la fois par l'API (`GET /api/planning`), le seed, et (à partir de l'étape 7) le front.

**Ajout futur d'un `User`** : pas de colonne `userId` aujourd'hui (pas de table `User` →
éviter un champ orphelin). Pour l'ajouter : créer `User`, ajouter des colonnes `userId`
nullable + FK sur `Recipe`, `Tag`, `PlannedMeal`, `ShoppingListItemCheck`, back-fill avec un
utilisateur par défaut, rendre la colonne obligatoire, puis filtrer `where: { userId }` dans
le service layer (`apps/api/src/services/`, point de passage centralisé).

## API

Voir les routes dans `apps/api/src/routes/`. Implémenté :
- `GET/POST /api/recipes`, `GET/PUT/DELETE /api/recipes/:id` (`search`/`tag`/`mealType` en
  query sur la liste)
- `GET/POST /api/tags`, `PUT/DELETE /api/tags/:id`
- `POST /api/uploads/photo` (multipart, jpg/png/webp, 5 Mo max, stocké dans `uploads/`)
- `GET /api/planning?weekStart=YYYY-MM-DD` (7 jours à partir du lundi fourni),
  `POST /api/planning` (ajoute toujours, jamais de remplacement — plusieurs repas par case),
  `PUT /api/planning/:id` (déplace date/type et/ou change `multiplier`, body partiel non vide),
  `DELETE /api/planning/:id`
- `GET /api/shopping-list?weekStart=` (ingrédients agrégés de la semaine + état coché),
  `PATCH /api/shopping-list/items` (bascule l'état coché, upsert)
- `GET /api/health`

Réponses JSON, erreurs au format `{ error: { code, message } }`, validation Zod (400),
404 si introuvable, 409 si conflit (ex. tag en double). Schémas Zod dans
`packages/shared/src/schemas/`.

## Conventions de code

- Identifiants (variables, fonctions, fichiers) en **anglais** ; textes d'interface et
  messages d'erreur utilisateur en **français**.
- Server Components par défaut pour les pages de lecture simple (ex. détail recette) ;
  Client Components (`'use client'`) pour tout ce qui est interactif (formulaires, planning,
  drag-and-drop, modales) avec TanStack Query.
- Validation des entrées utilisateur toujours via les schémas Zod de `packages/shared`,
  côté API (obligatoire) et côté front (UX).
- Pas de commentaires explicatifs sauf pour une contrainte non évidente (ex. choix de `String`
  pour les dates).
- **Planning / dnd-kit** : les ids de drag-and-drop sont préfixés par type
  (`recipe:<id>` depuis le panneau recettes, `meal:<id>` pour un repas déjà planifié,
  `slot:<date>:<mealType>` pour une case du planning) et portent les données utiles dans
  `data.current` (`WeekGridDesktop.tsx`) — évite d'avoir à re-fetch l'objet au `onDragEnd`.
  Semaine affichée pilotée par le paramètre d'URL `?semaine=YYYY-MM-DD`
  (`hooks/useSelectedWeek.ts`), partagé entre `/` et `/courses` (étape 9).
- **Dériver un état depuis un changement de props sans `useEffect`** : quand un état local
  doit se réinitialiser lorsqu'une prop change (ex. `MobilePlanning` resélectionne un jour
  quand `weekStart` change), ajuster l'état **pendant le rendu** (comparaison avec un
  `prevProp` gardé en state) plutôt que dans un `useEffect` qui appelle `setState` — pattern
  recommandé par React, et bloqué par le linter React Compiler de ce projet
  (`react-hooks/set-state-in-effect`, erreur et non warning).

## Design system

Tokens Tailwind dans `apps/web` (couleurs, rayons, ombres), extraits visuellement de
`docs/Miam_Planner.pdf` — valeurs approximatives, à ajuster sur feedback visuel.

- Fond crème `#FBF7EC`, sidebar/entête mobile vert sauge `#E3EFDD`, accent jaune `#F2C94C`.
- Lignes du planning : petit-déjeuner `#FBF3D5`, déjeuner `#E8F5E7`, dîner `#E4F0FB`,
  collation `#FBE7ED`.
- Badges de tag : Maison orange `#F2994A`, Sain vert `#27AE60`, Rapide bleu `#2F80ED`,
  Végét. violet `#9B51E0`, Festif rose/rouge `#EB5757`. Un tag créé par l'utilisateur choisit
  une couleur parmi une palette restreinte (`Tag.colorKey`).
- Tokens définis en CSS-first (`@theme` dans `apps/web/app/globals.css`, Tailwind v4) :
  `cream`, `sidebar`, `accent`, `card`, `ink`, `muted`, `border-subtle`,
  `meal-breakfast/lunch/dinner/snack`, `tag-*`, `radius-card`, `radius-pill`, `shadow-card`.
- Thème clair uniquement, pas de mode sombre (absent de la maquette, non demandé).
- Shell responsive (`components/layout/`) : bascule Sidebar ↔ MobileHeader/BottomNav au
  breakpoint `lg` (1024px) — pas de seuil explicite dans la maquette, choisi entre les deux
  largeurs de référence (390px/1280px).

## Tests

- `packages/shared` : logique pure — utilitaires de semaine (`src/date/week.test.ts`, 14 tests)
  et agrégation de la liste de courses (`src/shopping-list/aggregate.test.ts`, 8 tests :
  fusion par nom/unité normalisés, unités différentes non fusionnées, multiplicateur,
  arrondi, tri alphabétique français). 22 tests au total.
- `apps/api` : routes testées via `fastify.inject()` (succès, 400, 404, 409) — voir
  `src/routes/*.test.ts` (33 tests : recettes, tags, planning, liste de courses). Base SQLite dédiée (`prisma/test.db`, `DATABASE_URL` fixé dans
  `vitest.config.ts`), migrée automatiquement via `vitest.global-setup.ts`
  (`prisma migrate deploy`), remise à zéro avant chaque test (`src/test/helpers.ts`).
  Tests non parallélisés entre fichiers (`fileParallelism: false`) pour éviter les verrous
  SQLite concurrents. L'upload photo est vérifié manuellement (pas de test automatisé —
  multipart via `.inject()` jugé disproportionné pour la valeur ajoutée).
- `apps/web` : React Testing Library + Vitest (`vitest.config.ts`, environnement `jsdom`,
  cleanup auto après chaque test dans `vitest.setup.ts`). 7 tests : `TagBadge` (rendu),
  `ShoppingListItemRow` (toggle, style coché), `RecipeForm` (validation Zod bloquant la
  soumission, soumission réussie avec les bonnes données). Hooks TanStack Query et
  `next/navigation` mockés via `vi.mock` plutôt que de monter un vrai `QueryClientProvider`.
- Lancer : `pnpm test` (racine) ou `pnpm --filter <app> test`. 62 tests au total.

## Décisions d'architecture

- **pnpm workspaces sans Turborepo** : deux apps seulement, la complexité d'un orchestrateur
  de build n'est pas justifiée.
- **Dates en `String`** plutôt que `DateTime` : évite les décalages de fuseau horaire pour un
  planning par jour civil.
- **Pas de colonne `userId`** avant l'existence réelle d'un `User` : évite un champ mort dans
  le schéma (voir section Modèle de données).
- **Cases à cocher en base plutôt qu'en `localStorage`** : cohérent avec une architecture
  pilotée par l'API, survit aux redémarrages, prêt pour un accès multi-appareil.

## Accessibilité

- Modales/bottom sheets : `<dialog>` natif, toujours fermé via `ref.current?.close()` (jamais
  en appelant directement le callback `onClose`) — voir Pièges connus.
- Glisser-déposer du planning : alternative clavier complète via `KeyboardSensor` de dnd-kit
  (Espace pour saisir/déposer, flèches pour déplacer, Échap pour annuler).
- Lien d'évitement (« Aller au contenu principal ») en tout début de page
  (`components/layout/ResponsiveShell.tsx`), landmarks `<nav aria-label>` / `<main>`.
- Page 404 personnalisée en français (`app/not-found.tsx`).

## Pièges connus

- **`app.setErrorHandler` doit être enregistré avant tout `app.register(...)` de plugin/route
  dans `apps/api/src/app.ts`.** Fastify capture une référence au gestionnaire d'erreurs du
  parent au moment où le contexte enfant d'un plugin est créé ; un `setErrorHandler` posé
  après coup sur le parent ne remonte pas dans les contextes déjà enregistrés, et les routes
  retombent silencieusement sur le format d'erreur par défaut de Fastify (pas d'exception,
  juste le mauvais format de réponse — bug difficile à repérer sans test explicite sur le
  format d'erreur). Repéré en construisant les routes recettes/tags à l'étape 4.
- Les erreurs Prisma (`P2002`, `P2025`) sont identifiées par `error.code` en comparaison de
  chaîne, pas par `instanceof Prisma.PrismaClientKnownRequestError` : dans ce monorepo pnpm,
  la classe peut exister en plusieurs instances selon le point d'import, ce qui casse
  `instanceof`.
- `DATABASE_URL` SQLite relative au dossier `prisma/`, pas à la racine du package (voir
  Modèle de données) — une erreur ici crée un fichier `.db` fantôme imbriqué.
- Next.js 16 : conventions App Router potentiellement différentes de celles connues pour
  Next 14/15 — vérifier `node_modules/next/dist/docs/` avant d'écrire des routes/layouts non
  triviaux (voir `apps/web/AGENTS.md`, régénéré automatiquement par `next dev`, à garder).
- **Cache Components désactivés** (`cacheComponents`/`partialPrefetching` retirés de
  `next.config.ts` malgré le scaffold par défaut) : ce mode exige `'use cache'` ou
  `<Suspense>` autour de tout fetch serveur, sans bénéfice ici (données 100% dynamiques, API
  locale). Le rendu classique évite cette contrainte pour les Server Components à fetch direct.
- **`packages/shared` doit être compilé (`dist/`), pas consommé en source TS directe.**
  En l'exposant via `src/index.ts` (`exports` + `transpilePackages`), Turbopack ne résout pas
  les imports relatifs en `.js` pointant vers des `.ts` (convention NodeNext) : il traite
  silencieusement le `export *` concerné comme vide plutôt que d'échouer, donc `shared`
  paraît "sans exports" côté web. Retirer les `.js` corrige Turbopack mais casse `apps/api`
  (son `tsc` NodeNext exige ces extensions, y compris sur les fichiers de `shared` qu'il
  type-checke en l'important). Solution : `packages/shared` compile en vrai JS (`tsc`,
  NodeNext, `dist/index.js` + `.d.ts`), consommé comme un paquet npm normal par les deux apps.
  `pnpm --filter shared build`/`dev` (watch) requis avant que web/api voient un changement —
  automatique via `pnpm dev`/`pnpm build` à la racine.

## Règles de travail

- Mettre à jour ce fichier à la fin de chaque étape du plan d'implémentation, pour qu'il
  reflète toujours l'état réel du projet.
- Ne pas ajouter d'authentification ni de comptes utilisateurs sans demander explicitement.
- Lancer `pnpm lint` et `pnpm test` avant chaque commit.
