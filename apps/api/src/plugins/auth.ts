import type { FastifyReply, FastifyRequest } from 'fastify';
import { HttpError } from '../lib/errors.js';
import { getSessionUser, SESSION_COOKIE } from '../lib/session.js';

declare module 'fastify' {
  interface FastifyRequest {
    userId: string;
  }
}

export class UnauthorizedError extends HttpError {
  constructor(message = 'Vous devez être connecté.') {
    super(401, 'UNAUTHORIZED', message);
  }
}

export async function requireAuth(request: FastifyRequest, reply: FastifyReply) {
  const token = request.cookies[SESSION_COOKIE];
  const user = token ? await getSessionUser(token) : null;
  if (!user) {
    // Efface un cookie expiré/invalide pour que le front ne le considère plus comme connecté.
    if (token) reply.clearCookie(SESSION_COOKIE, { path: '/' });
    throw new UnauthorizedError();
  }
  request.userId = user.id;
}
