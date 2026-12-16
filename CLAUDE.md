# Miam Planner

## Présentation

Application de planification de repas, en français, avec comptes utilisateurs (données privées par compte) :
saisir des recettes, les placer dans un calendrier hebdomadaire affiché en page d'accueil,
générer automatiquement la liste de courses de la semaine. **V1 complète** (11 étapes de
construction, chacune testée — voir README pour le détail des fonctionnalités).

**Périmètre v1** : CRUD recettes (ingrédients, étapes, tags, type de repas, photo optionnelle),
calendrier hebdomadaire avec glisser-déposer et sélection via modale/bottom sheet, plusieurs
repas par case avec multiplicateur de portions, liste de courses agrégée avec cases à cocher
persistées, version mobile (390px) avec sélecteur de jours et nav basse.

**Étape 12 (branche `step/07-back`)** : inscription/connexion email + mot de passe, sessions en
base (cookie httpOnly), toutes les données cloisonnées par utilisateur, passage à PostgreSQL.

**Étape 13 (branche `step/08-profil`)** : page `/profil` — pseudo, avatar (photo recadrée ou
emoji sur couleur), foyer Solo/Duo/Famille, premier jour de semaine, types de repas affichés,
changement d'email / de mot de passe, suppression du compte.

**Étape 14 (branche `step/09-stats`)** : cartes de statistiques de la semaine au-dessus du
planning (repas, végét., maison, rapides, % planifié).

**Étape 15 (branche `step/10-notifications`)** : cloche de notifications (repas du jour, repas
restant à planifier cette semaine, rappel pour préparer la semaine suivante), désactivables
par type dans le profil.

**Étape 16 (branche `step/11-deploiement`)** : déploiement — site sur **Vercel**, API +
PostgreSQL sur **Railway** (Dockerfile, volume pour les photos), API relayée sous `/api` du
domaine du site, CI GitHub Actions. Guide pas à pas : [`docs/deploiement.md`](docs/deploiement.md).
Pas encore de nom de domaine (URL `*.vercel.app`).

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
- Fastify 5 (+ `@fastify/cookie`, `@fastify/rate-limit`), Prisma 6, PostgreSQL 16
  (`docker-compose.yml` à la racine)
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
docker compose up -d      # PostgreSQL local (bases `miam` + `miam_test`, créée par docker/init-test-db.sql)
pnpm dev                  # build shared, puis lance shared (watch) + web (:3000) + api (:4000)
pnpm dev:web / pnpm dev:api  # un seul process (suppose shared déjà buildé une fois)

# Base de données (dans apps/api, ou pnpm --filter api <script>)
pnpm --filter api prisma:generate
pnpm --filter api prisma:migrate   # migration dev
pnpm --filter api prisma:seed      # compte démo demo@miam.local / miam1234 + ses données
pnpm --filter api prisma:studio

pnpm lint                 # lint de tous les workspaces
pnpm test                 # tests de tous les workspaces
pnpm build                # build shared, puis web, puis api
pnpm format                # prettier --write
```

Variables d'environnement : voir `apps/api/.env.example` (`DATABASE_URL`, `PORT`, `WEB_ORIGIN`,
en production `UPLOADS_DIR`, `TRUST_PROXY`) et `apps/web/.env.example` (`NEXT_PUBLIC_API_URL` en
dev, `API_PROXY_TARGET` en production).

## Déploiement

Détail et procédure : [`docs/deploiement.md`](docs/deploiement.md).

- **Un seul domaine vu par le navigateur** : `next.config.ts` relaie `/api/*` et `/uploads/*`
  vers `API_PROXY_TARGET` (URL Railway, normalisée par `lib/api-proxy-target.ts` : `https://`
  ajouté si absent — Railway affiche son domaine sans schéma, ce qui cassait le build) ; en production `API_BASE_URL` vaut `""` (URL
  relative) si `NEXT_PUBLIC_API_URL` n'est pas défini. Le cookie de session appartient donc
  au domaine du site. `lib/api-server.ts` (Server Components) appelle directement
  `API_PROXY_TARGET`, une URL relative étant impossible côté serveur. `proxy.ts` exclut
  `/api` et `/uploads` de sa redirection vers `/connexion` (sinon la connexion elle-même
  serait redirigée).
- **API** : `apps/api/Dockerfile` (construit depuis la racine, `pnpm deploy --prod --legacy`
  → copie autonome avec `shared` compilé ; d'où les champs `files` des `package.json` de
  `api` et `shared`, `dist/` étant gitignoré). Au démarrage : `prisma migrate deploy` puis
  le serveur (`prisma` est une dépendance de production pour cela). `railway.json` à la
  racine (healthcheck `/api/health`). `UPLOADS_DIR` → volume `/data/uploads`. Le volume est
  monté en **root** par Railway : `docker-entrypoint.sh` démarre en root, crée et donne le
  dossier à `node`, puis relance migrations + serveur sous `node` (`setpriv`) — un `USER node`
  dans l'image donnait `EACCES: mkdir '/data/uploads'`.
  `TRUST_PROXY=true` → IP client lue dans `X-Forwarded-For` (limitation de débit de
  `/api/auth`).
- **Vercel** : Root Directory `apps/web`, `apps/web/vercel.json` (install + build de
  `shared` puis `web`), `ENABLE_EXPERIMENTAL_COREPACK=1` pour la version de pnpm.
- **CI** : `.github/workflows/ci.yml` (PostgreSQL de service `miam_test`, lint, tests,
  builds). Déploiement continu assuré par les intégrations GitHub de Vercel et Railway.

## Modèle de données

Schéma complet : `apps/api/prisma/schema.prisma`. Seed : `apps/api/prisma/seed.ts` — crée
(ou recrée) uniquement le compte démo `demo@miam.local` / `miam1234` avec 21 recettes, 5 tags
et un planning sur la semaine courante (calculé dynamiquement). Les autres comptes ne sont
jamais touchés par le seed.

`DATABASE_URL` : `postgresql://miam:miam@localhost:5432/miam` (voir `apps/api/.env.example`).

Règles métier clés :
- **Utilisateurs** : `User` (email unique normalisé trim + minuscule, `passwordHash` scrypt
  `scrypt$sel$hash` via `node:crypto`, `src/lib/password.ts`). `Session` : `id` = SHA-256 du
  jeton, le jeton brut n'existe que dans le cookie `miam_session` (httpOnly, SameSite=Lax,
  Secure en production, 30 jours). Session expirée supprimée à la lecture.
- **Profil** (`User`) : `displayName` (pseudo, nom d'affichage **non unique**, obligatoire,
  1–40 caractères ; les comptes antérieurs à la migration `profile` ont reçu le début de leur
  email). Avatar : `avatarUrl` (photo sous `uploads/avatars/`, **prioritaire**) sinon
  `avatarEmoji` + `avatarColor` (clé de `AVATAR_COLOR_KEYS`), sinon initiales côté front.
  Choisir un emoji ou une nouvelle photo supprime l'ancien fichier. Sérialisation unique dans
  `src/lib/serialize-user.ts` (renvoyée par register/login/me et les routes profil).
- **Préférences** : `householdType` SOLO=1 / DUO=2 / FAMILY=3–8 + `householdSize` (envoyés
  ensemble, cohérence vérifiée par `updateProfileSchema`) → portions par défaut des nouvelles
  recettes et multiplicateur proposé au planning (`suggestMultiplier`, `ceil(foyer /
  portions)`, borné 1–20). `weekStartsOn` MONDAY/SUNDAY → semaine par défaut
  (`getWeekStart(date, weekStartsOn)`) ; libellés de jours via `weekdayLabelFr(date)`, jamais
  par index. `hiddenMealTypes` → filtrés **côté API** (`src/lib/preferences.ts`) dans
  `GET /api/planning` et `GET /api/shopping-list`, au moins un type reste visible ; les repas
  restent en base. Les cases cochées étant liées au `weekStart`, passer au dimanche repart
  d'une liste vierge pour la semaine en cours (limitation connue).
- **Cloisonnement** : `Recipe`, `Tag`, `PlannedMeal`, `ShoppingListItemCheck` ont un `userId`
  obligatoire (FK cascade). Chaque route filtre par `request.userId` ; une ressource d'un autre
  utilisateur répond **404** (pas 403, pour ne pas révéler son existence). Unicité des tags par
  utilisateur (`@@unique([userId, name])`), clé des cases cochées préfixée par `userId`.
- **Dates** stockées en `String "YYYY-MM-DD"` (pas de `DateTime`) pour éviter les bugs de
  fuseau horaire sur un planning "jour civil".
- **Plusieurs repas par case** : pas de contrainte d'unicité sur `(date, mealType)` dans
  `PlannedMeal` — une case peut empiler plusieurs recettes.
- **Statistiques de la semaine** : fonction pure `computeWeekStats`
  (`packages/shared/src/planning/week-stats.ts`), calculée côté front sur les données de
  `GET /api/planning` (même requête TanStack Query que la grille, donc à jour à chaque ajout ou
  déplacement — pas de route dédiée). Chaque recette planifiée compte pour 1 (sans le
  multiplicateur). Végét./Maison/Rapides reconnus à la **couleur du tag** (`colorKey`
  `vegetarien`/`maison`/`rapide`), pas à son nom que l'utilisateur peut changer ; pourcentages
  rapportés au nombre de repas. % planifié = cases jour × type remplies (une case à plusieurs
  recettes compte une fois) / 7 × types de repas affichés. Composant `WeekStatsCards.tsx`
  (grille de 5 sur ordinateur, défilement horizontal sur mobile).
- **Notifications** : **calculées à la volée**, jamais stockées — fonction pure
  `computeNotifications` (`packages/shared/src/notifications/notifications.ts`), appelée par
  `GET /api/notifications?today=` sur les repas de la semaine en cours et de la suivante
  (`notificationDateRange`), hors types masqués. `today` vient du **navigateur** (jour civil de
  l'utilisateur, pas celui du serveur). Trois types : `TODAY_MEALS` (repas du jour),
  `EMPTY_SLOTS` (cases vides d'aujourd'hui à la fin de la semaine), `PLAN_NEXT_WEEK` (à partir
  du 4e jour de la semaine, si la suivante est remplie à moins de 50 %). Seul l'état lu est en
  base (`NotificationRead`, `@@unique([userId, key])`) ; la clé inclut le jour
  (`TODAY_MEALS:2026-12-17`, `EMPTY_SLOTS:…`) ou la semaine visée (`PLAN_NEXT_WEEK:<lundi>`), pour
  qu'un rappel toujours valable réapparaisse le lendemain. Lectures de plus de 60 jours purgées
  à chaque `GET`. `User.disabledNotifications` (comme `hiddenMealTypes`) désactive des types.
  Front : `NotificationBell.tsx` — sur ordinateur dans `WeekHeader` après les flèches de
  semaine (planning, courses), ailleurs dans
  `DesktopNotificationBar` en haut à droite ; dans l'en-tête mobile —
  ouvrir le panneau marque les non lues comme lues (mise à jour optimiste), elles restent
  marquées « Nouveau » tant que le panneau est ouvert. Les mutations du planning et des
  préférences invalident la requête `["notifications"]`.
- **Multiplicateur de portions** : `PlannedMeal.multiplier` (défaut 1) multiplie les quantités
  d'ingrédients de la recette dans la liste de courses.
- **Agrégation liste de courses** : fonction pure `aggregateShoppingList`
  (`packages/shared/src/shopping-list/aggregate.ts`, testée), regroupe par nom d'ingrédient
  normalisé (trim + minuscule) + unité normalisée, multiplie par `PlannedMeal.multiplier`
  avant de sommer, arrondit à 2 décimales. Nom affiché = normalisé + première lettre
  capitalisée (déterministe, ne dépend pas de l'ordre des recettes). Pas de conversion
  d'unité automatique : "200 g" et "0.2 kg" restent deux lignes (limitation connue).
- **Cases cochées** persistées en base (`ShoppingListItemCheck`, clé
  `userId + weekStart + ingrédient + unité`, tous deux normalisés côté API avant upsert), pas en
  `localStorage`. Front : mise à jour optimiste (`hooks/useShoppingList.ts`) pour un retour
  instantané au clic, rollback sur erreur.
- **Suppression d'une recette** planifiée : cascade sur `PlannedMeal` (confirmée côté front).
- **Calcul de semaine** : utilitaires purs dans `packages/shared/src/date/week.ts`
  (`getWeekStart`, `getWeekDates`, `addWeeks`, `formatWeekRangeFr`, …), testés et utilisés à
  la fois par l'API (`GET /api/planning`), le seed, et (à partir de l'étape 7) le front.

Les routes appellent Prisma directement (pas de couche `services/`) : tout nouvel accès
aux données **doit** filtrer par `userId: request.userId` (`findFirst({ where: { id, userId } })`
plutôt que `findUnique({ where: { id } })`). Couvert par `src/routes/isolation.test.ts`.

## API

Voir les routes dans `apps/api/src/routes/`. Publiques : `GET /api/health`,
`POST /api/auth/register` (201 + cookie, 409 si email pris), `POST /api/auth/login`
(401 `INVALID_CREDENTIALS`, même message que l'email existe ou non), `POST /api/auth/logout`
(204), `GET /api/auth/me` (401 sans session). Login/register limités à 10 requêtes/min/IP.
Toutes les autres routes sont enregistrées dans un scope protégé (`app.ts`, hook
`requireAuth` de `src/plugins/auth.ts`, 401 `UNAUTHORIZED` + effacement du cookie invalide) :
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
- `PATCH /api/profile` (pseudo, avatar emoji, préférences — partiel non vide),
  `POST/DELETE /api/profile/avatar` (multipart, champ `avatar`), `PUT /api/profile/email`,
  `PUT /api/profile/password` (révoque les **autres** sessions), `DELETE /api/profile`
  (supprime compte, données et fichiers, efface le cookie). Mot de passe actuel incorrect →
  **400 `INVALID_PASSWORD`** et non 401 (un 401 déclencherait la redirection vers `/connexion`
  du front). Fichiers : `src/lib/uploads.ts` (`saveUploadedImage`, `deleteUploadedFile`
  limité au dossier `uploads/`).
- `GET /api/notifications?today=YYYY-MM-DD` (notifications calculées + `read`),
  `POST /api/notifications/read` (`{ keys }`, idempotent, 204)

Réponses JSON, erreurs au format `{ error: { code, message } }`, validation Zod (400),
401 si non connecté, 404 si introuvable ou appartenant à un autre utilisateur, 409 si conflit (ex. tag en double). Schémas Zod dans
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
  Le panneau « Mes recettes » est un tiroir **fixé au bord droit de l'écran et superposé** à
  la grille (`RecipeDrawer.tsx`, fermé par défaut : seul l'onglet « dépasse ; », Échap ou un clic/toucher en
  dehors le referme — ce premier geste est consommé en phase de capture et n'agit pas sur la grille, et `WeekGridDesktop` le ferme au début du glisser d'une recette pour libérer la fin de
  semaine ; conteneur `pointer-events-none` pour que la zone sous l'onglet laisse passer clics
  et dépôts vers la grille ; contenu `inert` une fois fermé ; la page planning a `lg:pr-20` pour que l'onglet ne touche pas la grille), rendu **à l'intérieur** du `DndContext` de
  `WeekGridDesktop` : un `useDraggable` hors du contexte ne reçoit aucun écouteur et ne peut
  pas être glissé, sans erreur visible (bug présent jusqu'à l'étape 13).
  Semaine affichée pilotée par le paramètre d'URL `?semaine=YYYY-MM-DD`
  (`hooks/useSelectedWeek.ts`), partagé entre `/` et `/courses` (étape 9).
- **Auth côté front** : pages dans les groupes de routes `app/(app)/` (avec `ResponsiveShell`)
  et `app/(auth)/connexion`, `app/(auth)/inscription` (sans sidebar). `proxy.ts` (Next 16,
  remplace `middleware.ts`) redirige vers `/connexion?suivant=…` en l'absence du cookie —
  vérification optimiste seulement, il ne renvoie **pas** un utilisateur avec cookie hors de
  `/connexion` (un cookie expiré créerait une boucle). `?suivant=` passe par
  `lib/safe-redirect.ts` (chemins internes seulement). `apiFetch` envoie
  `credentials: "include"` ; `lib/api-server.ts` relaie le cookie de la requête via
  `next/headers`. Un 401 dans TanStack Query (`QueryProvider`) recharge vers `/connexion`.
  Le cookie posé par l'API (`:4000`) est lisible par le front (`:3000`) car les cookies ne
  sont pas isolés par port — en production, front et API doivent partager le même site.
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
  breakpoint `lg` (1024px). Sidebar `sticky` à hauteur d'écran (`h-dvh`) ; la colonne
  principale a `min-w-0` pour que les contenus larges (grille du planning) défilent dans
  leur propre conteneur au lieu d'élargir la page — pas de seuil explicite dans la maquette, choisi entre les deux
  largeurs de référence (390px/1280px).

## Tests

- `packages/shared` : logique pure — utilitaires de semaine (`src/date/week.test.ts`, 14 tests)
  et agrégation de la liste de courses (`src/shopping-list/aggregate.test.ts`, 8 tests :
  fusion par nom/unité normalisés, unités différentes non fusionnées, multiplicateur,
  arrondi, tri alphabétique français), schémas d'auth et de profil, `suggestMultiplier`,
  semaine au dimanche, `weekdayLabelFr`, `computeWeekStats` et `computeNotifications`. 55 tests
  au total.
- `apps/api` : routes testées via `fastify.inject()` (succès, 400, 404, 409) — voir
  `src/routes/*.test.ts` (70 tests : auth, profil, isolation entre utilisateurs, recettes,
  tags, planning, liste de courses, notifications). Base PostgreSQL dédiée `miam_test` (surchargeable via
  `TEST_DATABASE_URL`, Postgres doit tourner : `docker compose up -d`), migrée via
  `vitest.global-setup.ts` (`prisma migrate deploy`), remise à zéro avant chaque test
  (`src/test/helpers.ts`). `createAuthenticatedUser(app)` inscrit un utilisateur et renvoie un
  `inject` qui ajoute le cookie. Tests non parallélisés entre fichiers
  (`fileParallelism: false`) car ils partagent la même base. Envois d'images testés avec un
  corps multipart construit à la main (`multipartFile`, `TINY_PNG` dans `src/test/helpers.ts`) ;
  les fichiers créés sont supprimés après chaque test.
- `apps/web` : React Testing Library + Vitest (`vitest.config.ts`, environnement `jsdom`,
  cleanup auto après chaque test dans `vitest.setup.ts`). 43 tests : `normalizeApiProxyTarget`, `NotificationBell`, `isNavItemActive` (onglet actif sur les sous-pages), `WeekStatsCards`, `RecipeDrawer` (ouverture/fermeture, Échap, clic extérieur, `inert`), `LoginForm` (validation,
  redirection, erreur API), `RegisterForm` (pseudo), `PreferencesForm`, `Avatar`, calculs de
  recadrage (`components/profile/crop.ts`, le canvas n'existant pas dans jsdom, l'export est
  vérifié manuellement), `safeRedirectPath`, `TagBadge` (rendu),
  `ShoppingListItemRow` (toggle, style coché), `RecipeForm` (validation Zod bloquant la
  soumission, soumission réussie avec les bonnes données). Hooks TanStack Query et
  `next/navigation` mockés via `vi.mock` plutôt que de monter un vrai `QueryClientProvider`.
- Lancer : `pnpm test` (racine) ou `pnpm --filter <app> test`. 168 tests au total.

## Décisions d'architecture

- **pnpm workspaces sans Turborepo** : deux apps seulement, la complexité d'un orchestrateur
  de build n'est pas justifiée.
- **Dates en `String`** plutôt que `DateTime` : évite les décalages de fuseau horaire pour un
  planning par jour civil.
- **Sessions en base + cookie httpOnly plutôt que JWT** : révocables immédiatement
  (déconnexion, suppression de compte), jeton inaccessible au JavaScript du front. Hachage
  scrypt natif (`node:crypto`) plutôt qu'argon2 : aucune dépendance native à compiler.
- **PostgreSQL plutôt que SQLite** : base serveur prête pour un déploiement multi-utilisateur ;
  `docker-compose.yml` pour le local.
- **Cases à cocher en base plutôt qu'en `localStorage`** : cohérent avec une architecture
  pilotée par l'API, survit aux redémarrages, prêt pour un accès multi-appareil.

## Accessibilité

- Modales/bottom sheets : `<dialog>` natif, toujours fermé via `ref.current?.close()` (jamais
  en appelant directement le callback `onClose`) — voir Pièges connus.
  Centrées par `dialog:modal { margin: auto }` dans `app/globals.css` (`@layer base`) : le
  preflight Tailwind v4 met `margin: 0` partout et collait toutes les modales en haut à gauche.
  Ne pas ajouter de `m-*` sur une modale centrée ; le bottom sheet utilise `m-0 bottom-0`.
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
- PostgreSQL est **sensible à la casse** dans `contains` (SQLite ne l'était pas) : la recherche
  de recettes utilise `mode: 'insensitive'`. À reproduire sur toute nouvelle recherche texte.
- Historique de migrations repris à zéro lors du passage SQLite → PostgreSQL
  (`prisma/migrations/*_init`) : les anciennes bases `dev.db` ne sont pas migrées.
- Photos : l'upload exige une session, mais les fichiers restent servis en statique sous
  `/uploads/<uuid>` sans contrôle d'accès (nom non devinable — limite acceptée).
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
- Lancer `pnpm lint` et `pnpm test` avant chaque commit.
