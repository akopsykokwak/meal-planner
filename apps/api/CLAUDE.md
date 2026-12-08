# apps/api — conventions

Fastify + Prisma. Voir le `CLAUDE.md` racine pour le modèle de données complet et la liste
des endpoints.

- `src/app.ts` construit l'instance Fastify (utilisé aussi par les tests via `.inject()`),
  `src/server.ts` ne fait que démarrer l'écoute — ne pas mélanger les deux.
- Une route par fichier dans `src/routes/`, enregistrée dans `app.ts`.
- Validation des entrées avec les schémas Zod de `packages/shared` (`parse`/`safeParse` en
  début de handler), jamais de confiance aveugle dans `request.body`/`query`/`params`.
- Erreurs : lever une `FastifyError` (ou utiliser `reply.code(...).send(...)` directement
  pour les 400/404 attendus) ; le handler global dans `app.ts` formate `{ error: { code,
  message } }` — ne pas dupliquer ce format manuellement ailleurs.
- Accès base de données uniquement via `src/lib/prisma.ts` (singleton `PrismaClient`).
- Upload photo : fichiers stockés dans `uploads/` (gitignored), servis en statique via
  `@fastify/static` sous `/uploads/`.
