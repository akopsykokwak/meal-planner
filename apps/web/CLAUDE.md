# apps/web — conventions

Next.js App Router. Voir le `CLAUDE.md` racine pour l'architecture globale, le modèle de
données et le design system.

- `'use client'` pour tout composant interactif (formulaires, planning, drag-and-drop,
  modales, bottom sheets) ; Server Component par défaut sinon (ex. page de détail recette).
- Appels API côté client via `lib/api-client.ts` (base `NEXT_PUBLIC_API_URL`) + les hooks
  TanStack Query dans `hooks/` ; côté serveur (Server Components) via `lib/api-server.ts`
  (`fetch` direct, `cache: "no-store"`). Jamais de `fetch` dispersé ailleurs dans les
  composants.
- `packages/shared` doit être buildé (`pnpm --filter shared build`) avant de lancer `web` —
  voir "Pièges connus" dans le `CLAUDE.md` racine. `pnpm dev`/`pnpm build` à la racine s'en
  chargent déjà.
- Composants rangés par domaine (`components/planning`, `components/recipes`,
  `components/shopping-list`), primitives génériques dans `components/ui`.
- Formulaires : React Hook Form + `zodResolver` sur les schémas de `shared` (voir
  `components/recipes/RecipeForm.tsx`). Modales/confirmations : `<dialog>` natif
  (`components/ui/ConfirmDialog.tsx`), pas de librairie de modale.
- Un seul responsive (pas d'app mobile séparée) : breakpoints Tailwind, composants
  desktop/mobile dédiés quand l'interaction diffère (ex. `WeekGridDesktop` vs
  `DayPlanMobile`), pas seulement du CSS.
- Textes d'interface en français, identifiants en anglais.
