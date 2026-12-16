import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import type { MultipartFile } from '@fastify/multipart';
import { HttpError } from './errors.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// En production, `UPLOADS_DIR` pointe vers un volume persistant (ex. `/data/uploads` sur Railway).
export const UPLOADS_DIR = process.env.UPLOADS_DIR
  ? path.resolve(process.env.UPLOADS_DIR)
  : path.join(__dirname, '..', '..', 'uploads');
const PUBLIC_PREFIX = '/uploads/';

const ALLOWED_MIME_TYPES: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

type UploadSubdir = '' | 'avatars';

/** Enregistre une image envoyée en multipart et retourne son URL publique (`/uploads/...`). */
export async function saveUploadedImage(
  file: MultipartFile | undefined,
  subdir: UploadSubdir = '',
): Promise<string> {
  if (!file) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Aucun fichier reçu.');
  }

  const extension = ALLOWED_MIME_TYPES[file.mimetype];
  if (!extension) {
    file.file.resume();
    throw new HttpError(400, 'VALIDATION_ERROR', 'Format non supporté (jpg, png ou webp uniquement).');
  }

  const directory = path.join(UPLOADS_DIR, subdir);
  await fs.promises.mkdir(directory, { recursive: true });
  const filename = `${randomUUID()}${extension}`;
  const destination = path.join(directory, filename);
  await pipeline(file.file, fs.createWriteStream(destination));

  if (file.file.truncated) {
    await fs.promises.unlink(destination).catch(() => undefined);
    throw new HttpError(400, 'VALIDATION_ERROR', 'Image trop volumineuse (5 Mo maximum).');
  }

  return PUBLIC_PREFIX + (subdir ? `${subdir}/` : '') + filename;
}

/** Chemin disque d'une URL `/uploads/...`, ou `null` si elle sort du dossier des envois. */
export function resolveUploadPath(url: string): string | null {
  if (!url.startsWith(PUBLIC_PREFIX)) return null;
  const resolved = path.resolve(UPLOADS_DIR, url.slice(PUBLIC_PREFIX.length));
  return resolved.startsWith(UPLOADS_DIR + path.sep) ? resolved : null;
}

/** Supprime le fichier d'une URL `/uploads/...` ; ignore les fichiers absents ou hors du dossier. */
export async function deleteUploadedFile(url: string | null | undefined): Promise<void> {
  if (!url) return;
  const filePath = resolveUploadPath(url);
  if (!filePath) return;
  await fs.promises.unlink(filePath).catch(() => undefined);
}
