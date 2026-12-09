import type { FastifyInstance, FastifyReply } from 'fastify';
import { loginSchema, registerSchema } from 'shared';
import { prisma } from '../lib/prisma.js';
import { ConflictError, HttpError } from '../lib/errors.js';
import { hashPassword, verifyPassword } from '../lib/password.js';
import {
  createSession,
  deleteSession,
  SESSION_COOKIE,
  sessionCookieOptions,
} from '../lib/session.js';
import { serializeUser } from '../lib/serialize-user.js';
import { sendValidationError } from '../lib/validation.js';
import { requireAuth } from '../plugins/auth.js';

const AUTH_RATE_LIMIT = { max: 10, timeWindow: '1 minute' };

async function startSession(reply: FastifyReply, userId: string) {
  const token = await createSession(userId);
  reply.setCookie(SESSION_COOKIE, token, sessionCookieOptions());
}

export async function authRoutes(app: FastifyInstance) {
  app.post(
    '/api/auth/register',
    { config: { rateLimit: AUTH_RATE_LIMIT } },
    async (request, reply) => {
      const parsed = registerSchema.safeParse(request.body);
      if (!parsed.success) return sendValidationError(reply, parsed.error);
      const { displayName, email, password } = parsed.data;

      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) throw new ConflictError('Un compte existe déjà avec cet email.');

      const user = await prisma.user.create({
        data: { displayName, email, passwordHash: await hashPassword(password) },
      });
      await startSession(reply, user.id);
      return reply.status(201).send(serializeUser(user));
    },
  );

  app.post(
    '/api/auth/login',
    { config: { rateLimit: AUTH_RATE_LIMIT } },
    async (request, reply) => {
      const parsed = loginSchema.safeParse(request.body);
      if (!parsed.success) return sendValidationError(reply, parsed.error);
      const { email, password } = parsed.data;

      const user = await prisma.user.findUnique({ where: { email } });
      const valid = user ? await verifyPassword(password, user.passwordHash) : false;
      if (!user || !valid) {
        throw new HttpError(401, 'INVALID_CREDENTIALS', 'Email ou mot de passe incorrect.');
      }

      await startSession(reply, user.id);
      return serializeUser(user);
    },
  );

  app.post('/api/auth/logout', async (request, reply) => {
    const token = request.cookies[SESSION_COOKIE];
    if (token) await deleteSession(token);
    reply.clearCookie(SESSION_COOKIE, { path: '/' });
    return reply.status(204).send();
  });

  app.get('/api/auth/me', { onRequest: requireAuth }, async (request) => {
    const user = await prisma.user.findUniqueOrThrow({ where: { id: request.userId } });
    return serializeUser(user);
  });
}
