# Déploiement

Architecture de production :

```
Navigateur ──► Vercel (Next.js, apps/web)
                 ├─ pages du site
                 ├─ /api/*      ─┐ relayés (rewrites, next.config.ts)
                 └─ /uploads/*  ─┴─► Railway : API Fastify (apps/api, Dockerfile)
                                        ├─ PostgreSQL Railway
                                        └─ volume /data/uploads (photos)
```

Le navigateur ne parle qu'au domaine du site : pas de CORS, et le cookie de session
(`miam_session`, httpOnly, Secure) appartient au domaine du site. Le site et l'API ne doivent
donc **pas** être appelés sur deux domaines différents depuis le navigateur.

## 1. API sur Railway

1. Créer un projet Railway, puis **New → Database → PostgreSQL**.
2. **New → GitHub Repo** → ce dépôt. Railway lit `railway.json` à la racine : build avec
   `apps/api/Dockerfile`, healthcheck sur `/api/health`. Laisser le « Root Directory » vide
   (le Dockerfile a besoin de tout le monorepo).
3. Sur ce service, **Settings → Volumes → Add volume**, point de montage `/data`.
4. **Variables** :

   | Variable | Valeur |
   |---|---|
   | `DATABASE_URL` | `${{Postgres.DATABASE_URL}}` (référence vers la base Railway) |
   | `UPLOADS_DIR` | `/data/uploads` |
   | `TRUST_PROXY` | `true` |
   | `WEB_ORIGIN` | URL du site Vercel, ex. `https://miam-planner.vercel.app` |

   `NODE_ENV=production` et le port sont déjà gérés (Dockerfile, variable `PORT` fournie par
   Railway).
5. **Settings → Networking → Generate Domain** : noter l'URL publique, ex.
   `https://miam-api-production.up.railway.app`.

Les migrations Prisma (`prisma migrate deploy`) s'appliquent automatiquement à chaque
démarrage du conteneur, avant le lancement du serveur. Le compte de démo n'est **pas** créé en
production (pas de seed).

## 2. Site sur Vercel

1. **Add New → Project** → ce dépôt.
2. **Root Directory** : `apps/web` (garder « Include files outside the root directory »
   activé : le site dépend de `packages/shared`). Les commandes d'installation et de build
   viennent de `apps/web/vercel.json`.
3. **Environment Variables** :

   | Variable | Valeur |
   |---|---|
   | `API_PROXY_TARGET` | URL publique de l'API Railway, ex. `https://miam-api-production.up.railway.app` (`https://` ajouté s'il manque) |
   | `ENABLE_EXPERIMENTAL_COREPACK` | `1` (pnpm à la version du champ `packageManager`) |

   Ne **pas** définir `NEXT_PUBLIC_API_URL` : en production, le front appelle `/api/...` en URL
   relative.
4. Déployer, puis reporter l'URL Vercel dans `WEB_ORIGIN` côté Railway. `API_PROXY_TARGET` est
   lue **au build** : après l'avoir modifiée, relancer un déploiement Vercel.

## 3. Nom de domaine (plus tard)

Ajouter le domaine dans Vercel (**Settings → Domains**) ; rien à changer côté API à part
`WEB_ORIGIN`. Le domaine Railway de l'API reste technique, il n'est jamais vu par le
navigateur.

## 4. Vérifications après déploiement

- `https://<site>/api/health` → `{"status":"ok"}` (passe par le relais Vercel).
- Inscription, connexion, rechargement de la page : la session tient (cookie sur le domaine
  du site).
- Envoi d'une photo de recette puis redéploiement de l'API : la photo est toujours là
  (volume).

## Intégration continue

`.github/workflows/ci.yml` lance à chaque PR et sur `main` : lint, tests (avec un PostgreSQL
de service), build du site et de l'API. Le déploiement reste déclenché par Vercel et
Railway à chaque push sur `main` (intégrations GitHub), sans secret dans GitHub.

## Limites connues

- Une seule instance de l'API (photos sur un volume local au conteneur).
- La limitation de débit de `/api/auth` se fait par IP lue dans `X-Forwarded-For` : un appel
  direct à l'URL Railway peut falsifier cet en-tête. À durcir si l'API est attaquée
  (réseau privé, clé partagée entre Vercel et l'API).
- Les fichiers sous `/uploads` restent publics (nom non devinable), comme en local.
