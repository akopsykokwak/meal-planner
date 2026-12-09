import type { FastifyInstance } from 'fastify';
import { saveUploadedImage } from '../lib/uploads.js';

export async function uploadRoutes(app: FastifyInstance) {
  app.post('/api/uploads/photo', async (request, reply) => {
    const url = await saveUploadedImage(await request.file());
    return reply.status(201).send({ url });
  });
}
