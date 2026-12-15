import fs from 'node:fs';
import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../app.js';
import { prisma } from '../lib/prisma.js';
import { resolveUploadPath } from '../lib/uploads.js';
import {
  type AuthenticatedInject,
  createAuthenticatedUser,
  extractSessionCookie,
  multipartFile,
  resetDb,
  TEST_PASSWORD,
  TINY_PNG,
  validRecipePayload,
} from '../test/helpers.js';

const WEEK = '2026-11-02';

describe('profile routes', () => {
  let app: FastifyInstance;
  let inject: AuthenticatedInject;
  let userId: string;
  const createdFiles: string[] = [];

  beforeEach(async () => {
    await resetDb();
    app = await buildApp();
    ({ inject, id: userId } = await createAuthenticatedUser(app, 'camille@example.com'));
  });

  afterEach(async () => {
    await app.close();
    for (const url of createdFiles.splice(0)) {
      const filePath = resolveUploadPath(url);
      if (filePath) await fs.promises.unlink(filePath).catch(() => undefined);
    }
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  async function uploadAvatar(): Promise<string> {
    const res = await inject({
      method: 'POST',
      url: '/api/profile/avatar',
      ...multipartFile('avatar', 'avatar.png', 'image/png', TINY_PNG),
    });
    expect(res.statusCode).toBe(200);
    const url = JSON.parse(res.body).avatar.url as string;
    createdFiles.push(url);
    return url;
  }

  function fileExists(url: string) {
    return fs.existsSync(resolveUploadPath(url)!);
  }

  it('returns the full profile with defaults on /me', async () => {
    const res = await inject({ method: 'GET', url: '/api/auth/me' });
    expect(JSON.parse(res.body)).toEqual({
      id: userId,
      email: 'camille@example.com',
      displayName: 'camille',
      avatar: { url: null, emoji: null, color: null },
      householdType: 'DUO',
      householdSize: 2,
      weekStartsOn: 'MONDAY',
      hiddenMealTypes: [],
      disabledNotifications: [],
    });
  });

  it('rejects a registration without display name', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/auth/register',
      payload: {
        email: 'sans-pseudo@example.com',
        password: TEST_PASSWORD,
        passwordConfirmation: TEST_PASSWORD,
      },
    });
    expect(res.statusCode).toBe(400);
  });

  it('updates display name and preferences', async () => {
    const res = await inject({
      method: 'PATCH',
      url: '/api/profile',
      payload: {
        displayName: ' Cam ',
        householdType: 'FAMILY',
        householdSize: 4,
        weekStartsOn: 'SUNDAY',
        hiddenMealTypes: ['SNACK'],
      },
    });
    expect(res.statusCode).toBe(200);
    expect(JSON.parse(res.body)).toMatchObject({
      displayName: 'Cam',
      householdType: 'FAMILY',
      householdSize: 4,
      weekStartsOn: 'SUNDAY',
      hiddenMealTypes: ['SNACK'],
    });
  });

  it('rejects an inconsistent household with 400', async () => {
    const res = await inject({
      method: 'PATCH',
      url: '/api/profile',
      payload: { householdType: 'SOLO', householdSize: 3 },
    });
    expect(res.statusCode).toBe(400);
    expect(JSON.parse(res.body).error.code).toBe('VALIDATION_ERROR');
  });

  it('stores an avatar photo and deletes the previous one on replacement', async () => {
    await inject({
      method: 'PATCH',
      url: '/api/profile',
      payload: { avatarEmoji: '🦊', avatarColor: 'sun' },
    });
    const first = await uploadAvatar();
    expect(first).toMatch(/^\/uploads\/avatars\/.+\.png$/);
    expect(fileExists(first)).toBe(true);

    const me = JSON.parse((await inject({ method: 'GET', url: '/api/auth/me' })).body);
    expect(me.avatar).toEqual({ url: first, emoji: null, color: null });

    const second = await uploadAvatar();
    expect(fileExists(first)).toBe(false);
    expect(fileExists(second)).toBe(true);
  });

  it('rejects a non-image avatar', async () => {
    const res = await inject({
      method: 'POST',
      url: '/api/profile/avatar',
      ...multipartFile('avatar', 'note.txt', 'text/plain', Buffer.from('coucou')),
    });
    expect(res.statusCode).toBe(400);
  });

  it('replaces the photo with an emoji avatar and deletes the file', async () => {
    const photo = await uploadAvatar();
    const res = await inject({
      method: 'PATCH',
      url: '/api/profile',
      payload: { avatarEmoji: '🦊', avatarColor: 'sun' },
    });
    expect(JSON.parse(res.body).avatar).toEqual({ url: null, emoji: '🦊', color: 'sun' });
    expect(fileExists(photo)).toBe(false);
  });

  it('removes the avatar', async () => {
    const photo = await uploadAvatar();
    const res = await inject({ method: 'DELETE', url: '/api/profile/avatar' });
    expect(JSON.parse(res.body).avatar).toEqual({ url: null, emoji: null, color: null });
    expect(fileExists(photo)).toBe(false);
  });

  describe('email change', () => {
    it('rejects a wrong current password with 400 INVALID_PASSWORD', async () => {
      const res = await inject({
        method: 'PUT',
        url: '/api/profile/email',
        payload: { email: 'nouveau@example.com', currentPassword: 'mauvais' },
      });
      expect(res.statusCode).toBe(400);
      expect(JSON.parse(res.body).error.code).toBe('INVALID_PASSWORD');
    });

    it('rejects an email used by another account with 409', async () => {
      await createAuthenticatedUser(app, 'pris@example.com');
      const res = await inject({
        method: 'PUT',
        url: '/api/profile/email',
        payload: { email: 'pris@example.com', currentPassword: TEST_PASSWORD },
      });
      expect(res.statusCode).toBe(409);
    });

    it('changes the email used to log in', async () => {
      const res = await inject({
        method: 'PUT',
        url: '/api/profile/email',
        payload: { email: 'Nouveau@Example.com', currentPassword: TEST_PASSWORD },
      });
      expect(JSON.parse(res.body).email).toBe('nouveau@example.com');

      const login = await app.inject({
        method: 'POST',
        url: '/api/auth/login',
        payload: { email: 'nouveau@example.com', password: TEST_PASSWORD },
      });
      expect(login.statusCode).toBe(200);
    });
  });

  it('changes the password and revokes the other sessions only', async () => {
    const otherLogin = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: 'camille@example.com', password: TEST_PASSWORD },
    });
    const otherCookie = extractSessionCookie(otherLogin.headers['set-cookie']);

    const res = await inject({
      method: 'PUT',
      url: '/api/profile/password',
      payload: {
        currentPassword: TEST_PASSWORD,
        newPassword: 'nouveau-mot-de-passe',
        newPasswordConfirmation: 'nouveau-mot-de-passe',
      },
    });
    expect(res.statusCode).toBe(204);

    expect((await inject({ method: 'GET', url: '/api/auth/me' })).statusCode).toBe(200);
    const other = await app.inject({
      method: 'GET',
      url: '/api/auth/me',
      headers: { cookie: otherCookie },
    });
    expect(other.statusCode).toBe(401);

    const login = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { email: 'camille@example.com', password: 'nouveau-mot-de-passe' },
    });
    expect(login.statusCode).toBe(200);
  });

  describe('account deletion', () => {
    it('rejects a wrong password and keeps the account', async () => {
      const res = await inject({
        method: 'DELETE',
        url: '/api/profile',
        payload: { currentPassword: 'mauvais' },
      });
      expect(res.statusCode).toBe(400);
      expect(await prisma.user.count({ where: { id: userId } })).toBe(1);
    });

    it('deletes the user, their data and files, but not other users', async () => {
      const other = await createAuthenticatedUser(app, 'autre@example.com');
      await other.inject({ method: 'POST', url: '/api/recipes', payload: validRecipePayload() });

      const avatar = await uploadAvatar();
      const photoRes = await inject({
        method: 'POST',
        url: '/api/uploads/photo',
        ...multipartFile('photo', 'plat.png', 'image/png', TINY_PNG),
      });
      const photo = JSON.parse(photoRes.body).url as string;
      createdFiles.push(photo);
      await inject({
        method: 'POST',
        url: '/api/recipes',
        payload: validRecipePayload({ photoUrl: photo }),
      });

      const res = await inject({
        method: 'DELETE',
        url: '/api/profile',
        payload: { currentPassword: TEST_PASSWORD },
      });
      expect(res.statusCode).toBe(204);
      expect(String(res.headers['set-cookie'])).toContain('miam_session=;');

      expect(await prisma.user.count({ where: { id: userId } })).toBe(0);
      expect(await prisma.recipe.count({ where: { userId } })).toBe(0);
      expect(await prisma.session.count({ where: { userId } })).toBe(0);
      expect(fileExists(avatar)).toBe(false);
      expect(fileExists(photo)).toBe(false);
      expect(await prisma.recipe.count({ where: { userId: other.id } })).toBe(1);
    });
  });

  it('hides meal types from planning and shopping list, and shows them again', async () => {
    const recipeRes = await inject({
      method: 'POST',
      url: '/api/recipes',
      payload: validRecipePayload({ mealType: 'SNACK' }),
    });
    const recipeId = JSON.parse(recipeRes.body).id;
    await inject({
      method: 'POST',
      url: '/api/planning',
      payload: { date: WEEK, mealType: 'SNACK', recipeId },
    });

    const fetchWeek = async () => ({
      planning: JSON.parse(
        (await inject({ method: 'GET', url: `/api/planning?weekStart=${WEEK}` })).body,
      ),
      shopping: JSON.parse(
        (await inject({ method: 'GET', url: `/api/shopping-list?weekStart=${WEEK}` })).body,
      ),
    });

    await inject({ method: 'PATCH', url: '/api/profile', payload: { hiddenMealTypes: ['SNACK'] } });
    expect(await fetchWeek()).toEqual({ planning: [], shopping: [] });

    await inject({ method: 'PATCH', url: '/api/profile', payload: { hiddenMealTypes: [] } });
    const visible = await fetchWeek();
    expect(visible.planning).toHaveLength(1);
    expect(visible.shopping).toHaveLength(1);
  });
});
