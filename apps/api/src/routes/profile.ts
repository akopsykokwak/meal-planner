import type { FastifyInstance } from 'fastify';
import type { Prisma } from '@prisma/client';
import {
  changeEmailSchema,
  changePasswordSchema,
  deleteAccountSchema,
  updateProfileSchema,
} from 'shared';
import { prisma } from '../lib/prisma.js';
import { ConflictError, HttpError } from '../lib/errors.js';
import { hashPassword, verifyPassword } from '../lib/password.js';
import { serializeUser } from '../lib/serialize-user.js';
import { deleteOtherSessions, SESSION_COOKIE } from '../lib/session.js';
import { deleteUploadedFile, saveUploadedImage } from '../lib/uploads.js';
import { sendValidationError } from '../lib/validation.js';

// 400 et non 401 : le front interprète un 401 comme une session expirée et redirige vers
// la page de connexion, ce qui ferait perdre la saisie en cours.
class InvalidPasswordError extends HttpError {
  constructor() {
    super(400, 'INVALID_PASSWORD', 'Mot de passe actuel incorrect.');
  }
}

async function assertCurrentPassword(userId: string, password: string) {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  if (!(await verifyPassword(password, user.passwordHash))) throw new InvalidPasswordError();
  return user;
}

export async function profileRoutes(app: FastifyInstance) {
  app.patch('/api/profile', async (request, reply) => {
    const parsed = updateProfileSchema.safeParse(request.body);
    if (!parsed.success) return sendValidationError(reply, parsed.error);
    const data = parsed.data;

    const current = await prisma.user.findUniqueOrThrow({ where: { id: request.userId } });
    const update: Prisma.UserUpdateInput = {
      displayName: data.displayName,
      householdType: data.householdType,
      householdSize: data.householdSize,
      weekStartsOn: data.weekStartsOn,
      hiddenMealTypes: data.hiddenMealTypes,
      disabledNotifications: data.disabledNotifications,
    };
    if (data.avatarEmoji !== undefined) {
      update.avatarEmoji = data.avatarEmoji;
      update.avatarColor = data.avatarColor;
      update.avatarUrl = null;
    }

    const user = await prisma.user.update({ where: { id: request.userId }, data: update });
    if (data.avatarEmoji !== undefined) await deleteUploadedFile(current.avatarUrl);
    return serializeUser(user);
  });

  app.post('/api/profile/avatar', async (request) => {
    const url = await saveUploadedImage(await request.file(), 'avatars');
    const current = await prisma.user.findUniqueOrThrow({ where: { id: request.userId } });
    const user = await prisma.user.update({
      where: { id: request.userId },
      data: { avatarUrl: url, avatarEmoji: null, avatarColor: null },
    });
    await deleteUploadedFile(current.avatarUrl);
    return serializeUser(user);
  });

  app.delete('/api/profile/avatar', async (request) => {
    const current = await prisma.user.findUniqueOrThrow({ where: { id: request.userId } });
    const user = await prisma.user.update({
      where: { id: request.userId },
      data: { avatarUrl: null, avatarEmoji: null, avatarColor: null },
    });
    await deleteUploadedFile(current.avatarUrl);
    return serializeUser(user);
  });

  app.put('/api/profile/email', async (request, reply) => {
    const parsed = changeEmailSchema.safeParse(request.body);
    if (!parsed.success) return sendValidationError(reply, parsed.error);
    const { email, currentPassword } = parsed.data;

    await assertCurrentPassword(request.userId, currentPassword);
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing && existing.id !== request.userId) {
      throw new ConflictError('Un compte existe déjà avec cet email.');
    }

    const user = await prisma.user.update({ where: { id: request.userId }, data: { email } });
    return serializeUser(user);
  });

  app.put('/api/profile/password', async (request, reply) => {
    const parsed = changePasswordSchema.safeParse(request.body);
    if (!parsed.success) return sendValidationError(reply, parsed.error);
    const { currentPassword, newPassword } = parsed.data;

    await assertCurrentPassword(request.userId, currentPassword);
    await prisma.user.update({
      where: { id: request.userId },
      data: { passwordHash: await hashPassword(newPassword) },
    });
    await deleteOtherSessions(request.userId, request.cookies[SESSION_COOKIE]!);
    return reply.status(204).send();
  });

  app.delete('/api/profile', async (request, reply) => {
    const parsed = deleteAccountSchema.safeParse(request.body);
    if (!parsed.success) return sendValidationError(reply, parsed.error);

    const user = await assertCurrentPassword(request.userId, parsed.data.currentPassword);
    const recipePhotos = await prisma.recipe.findMany({
      where: { userId: user.id, photoUrl: { not: null } },
      select: { photoUrl: true },
    });

    await prisma.user.delete({ where: { id: user.id } });
    await Promise.all(
      [user.avatarUrl, ...recipePhotos.map((recipe) => recipe.photoUrl)].map(deleteUploadedFile),
    );

    reply.clearCookie(SESSION_COOKIE, { path: '/' });
    return reply.status(204).send();
  });
}
