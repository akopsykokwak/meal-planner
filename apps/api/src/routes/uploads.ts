import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import { pipeline } from 'node:stream/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { FastifyInstance } from 'fastify';
import { HttpError } from '../lib/errors.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS_DIR = path.join(__dirname, '..', '..', 'uploads');

const ALLOWED_MIME_TYPES: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

export async function uploadRoutes(app: FastifyInstance) {
  app.post('/api/uploads/photo', async (request, reply) => {
    const file = await request.file();
    if (!file) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'Aucun fichier reçu.');
    }

    const extension = ALLOWED_MIME_TYPES[file.mimetype];
    if (!extension) {
      throw new HttpError(
        400,
        'VALIDATION_ERROR',
        'Format non supporté (jpg, png ou webp uniquement).',
      );
    }

    const filename = `${randomUUID()}${extension}`;
    const destination = path.join(UPLOADS_DIR, filename);
    await pipeline(file.file, fs.createWriteStream(destination));

    if (file.file.truncated) {
      await fs.promises.unlink(destination).catch(() => undefined);
      throw new HttpError(400, 'VALIDATION_ERROR', 'Image trop volumineuse (5 Mo maximum).');
    }

    return reply.status(201).send({ url: `/uploads/${filename}` });
  });
}
