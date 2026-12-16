import fs from 'node:fs';
import Fastify, { type FastifyError } from 'fastify';
import cors from '@fastify/cors';
import fastifyStatic from '@fastify/static';
import multipart from '@fastify/multipart';
import cookie from '@fastify/cookie';
import rateLimit from '@fastify/rate-limit';
import { UPLOADS_DIR } from './lib/uploads.js';
import { requireAuth } from './plugins/auth.js';
import { healthRoutes } from './routes/health.js';
import { authRoutes } from './routes/auth.js';
import { recipeRoutes } from './routes/recipes.js';
import { tagRoutes } from './routes/tags.js';
import { uploadRoutes } from './routes/uploads.js';
import { planningRoutes } from './routes/planning.js';
import { shoppingListRoutes } from './routes/shopping-list.js';
import { profileRoutes } from './routes/profile.js';
import { notificationRoutes } from './routes/notifications.js';

export async function buildApp() {
  const app = Fastify({
    logger: process.env.NODE_ENV !== 'test',
    // Derrière les proxys de Vercel et Railway : l'IP du client (pour la limitation de débit
    // de /api/auth) est lue dans X-Forwarded-For. Laisser désactivé sans proxy de confiance.
    trustProxy: process.env.TRUST_PROXY === 'true',
  });

  // Doit être enregistré avant tout plugin/route : Fastify capture une référence au
  // gestionnaire d'erreurs du parent au moment où chaque contexte enfant est créé par
  // `register()`. Un `setErrorHandler` posé après ne remonte pas dans les contextes déjà créés.
  app.setErrorHandler((error: FastifyError, _request, reply) => {
    // Les erreurs Prisma connues (ex. contrainte unique) sont identifiées par leur `code`
    // ("P2xxx") plutôt que par `instanceof`, car les classes d'erreur Prisma peuvent exister
    // en plusieurs instances dans un monorepo pnpm et casser les vérifications `instanceof`.
    const prismaCode = (error as { code?: string }).code;
    if (prismaCode === 'P2002') {
      return reply
        .status(409)
        .send({ error: { code: 'CONFLICT', message: 'Cette ressource existe déjà.' } });
    }
    if (prismaCode === 'P2025') {
      return reply
        .status(404)
        .send({ error: { code: 'NOT_FOUND', message: 'Ressource introuvable.' } });
    }

    const statusCode = (error as { statusCode?: number }).statusCode ?? 500;
    const code = (error as { code?: string }).code ?? 'INTERNAL_ERROR';
    if (statusCode >= 500) {
      app.log.error(error);
    }
    return reply.status(statusCode).send({
      error: {
        code,
        message: statusCode >= 500 ? 'Erreur interne.' : error.message,
      },
    });
  });

  await app.register(cors, {
    origin: process.env.WEB_ORIGIN ?? 'http://localhost:3000',
    credentials: true,
  });

  await app.register(cookie);
  await app.register(rateLimit, { global: false });
  app.decorateRequest('userId', '');

  await app.register(multipart, {
    limits: { fileSize: 5 * 1024 * 1024 },
  });

  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  await app.register(fastifyStatic, {
    root: UPLOADS_DIR,
    prefix: '/uploads/',
  });

  await app.register(healthRoutes);
  await app.register(authRoutes);

  await app.register(async (protectedScope) => {
    protectedScope.addHook('onRequest', requireAuth);
    await protectedScope.register(recipeRoutes);
    await protectedScope.register(tagRoutes);
    await protectedScope.register(uploadRoutes);
    await protectedScope.register(planningRoutes);
    await protectedScope.register(shoppingListRoutes);
    await protectedScope.register(profileRoutes);
    await protectedScope.register(notificationRoutes);
  });

  return app;
}
