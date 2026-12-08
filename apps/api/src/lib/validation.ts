import type { FastifyReply } from 'fastify';
import type { ZodError } from 'zod';

export function sendValidationError(reply: FastifyReply, error: ZodError) {
  const message = error.issues.map((issue) => issue.message).join(' ') || 'Données invalides.';
  return reply.status(400).send({
    error: {
      code: 'VALIDATION_ERROR',
      message,
    },
  });
}
