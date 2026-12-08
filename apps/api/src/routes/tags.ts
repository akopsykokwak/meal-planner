import type { FastifyInstance } from 'fastify';
import { createTagSchema, updateTagSchema } from 'shared';
import { prisma } from '../lib/prisma.js';
import { NotFoundError } from '../lib/errors.js';
import { sendValidationError } from '../lib/validation.js';

export async function tagRoutes(app: FastifyInstance) {
  app.get('/api/tags', async (request) => {
    return prisma.tag.findMany({ where: { userId: request.userId }, orderBy: { name: 'asc' } });
  });

  app.post('/api/tags', async (request, reply) => {
    const parsed = createTagSchema.safeParse(request.body);
    if (!parsed.success) return sendValidationError(reply, parsed.error);
    const tag = await prisma.tag.create({ data: { ...parsed.data, userId: request.userId } });
    return reply.status(201).send(tag);
  });

  app.put('/api/tags/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const parsed = updateTagSchema.safeParse(request.body);
    if (!parsed.success) return sendValidationError(reply, parsed.error);

    const existing = await prisma.tag.findFirst({ where: { id, userId: request.userId } });
    if (!existing) throw new NotFoundError('Tag introuvable.');

    const tag = await prisma.tag.update({ where: { id }, data: parsed.data });
    return tag;
  });

  app.delete('/api/tags/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const existing = await prisma.tag.findFirst({ where: { id, userId: request.userId } });
    if (!existing) throw new NotFoundError('Tag introuvable.');
    await prisma.tag.delete({ where: { id } });
    return reply.status(204).send();
  });
}
