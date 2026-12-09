import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../app.js';
import { prisma } from '../lib/prisma.js';
import { extractSessionCookie, resetDb, TEST_PASSWORD } from '../test/helpers.js';

const credentials = {
  displayName: 'Camille',
  email: 'camille@example.com',
  password: TEST_PASSWORD,
  passwordConfirmation: TEST_PASSWORD,
};

describe('auth routes', () => {
  let app: FastifyInstance;

  beforeEach(async () => {
    await resetDb();
    app = await buildApp();
  });

  afterEach(async () => {
    await app.close();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  function register(payload: Record<string, unknown> = credentials) {
    return app.inject({ method: 'POST', url: '/api/auth/register', payload });
  }

  function login(email: string, password: string) {
    return app.inject({ method: 'POST', url: '/api/auth/login', payload: { email, password } });
  }

  function me(cookie?: string) {
    return app.inject({
      method: 'GET',
      url: '/api/auth/me',
      headers: cookie ? { cookie } : {},
    });
  }

  it('registers a user, sets an httpOnly session cookie and hashes the password', async () => {
    const res = await register({ ...credentials, email: '  Camille@Example.COM ' });
    expect(res.statusCode).toBe(201);
    expect(JSON.parse(res.body)).toMatchObject({ email: 'camille@example.com' });

    const setCookie = String(res.headers['set-cookie']);
    expect(setCookie).toContain('miam_session=');
    expect(setCookie).toContain('HttpOnly');
    expect(setCookie).toContain('SameSite=Lax');

    const user = await prisma.user.findUniqueOrThrow({ where: { email: 'camille@example.com' } });
    expect(user.passwordHash).not.toContain(TEST_PASSWORD);
    expect(user.passwordHash.startsWith('scrypt$')).toBe(true);
  });

  it('rejects a duplicate email with 409', async () => {
    await register();
    const res = await register({ ...credentials, email: 'CAMILLE@example.com' });
    expect(res.statusCode).toBe(409);
    expect(JSON.parse(res.body).error.code).toBe('CONFLICT');
  });

  it('rejects a short password with 400', async () => {
    const res = await register({ ...credentials, password: 'court', passwordConfirmation: 'court' });
    expect(res.statusCode).toBe(400);
    expect(JSON.parse(res.body).error.code).toBe('VALIDATION_ERROR');
  });

  it('logs in with valid credentials and returns the current user', async () => {
    await register();
    const res = await login('camille@example.com', TEST_PASSWORD);
    expect(res.statusCode).toBe(200);

    const meRes = await me(extractSessionCookie(res.headers['set-cookie']));
    expect(meRes.statusCode).toBe(200);
    expect(JSON.parse(meRes.body)).toMatchObject({ email: 'camille@example.com' });
  });

  it('rejects a wrong password and an unknown email with the same 401', async () => {
    await register();
    const wrongPassword = await login('camille@example.com', 'mauvais-mot-de-passe');
    const unknownEmail = await login('inconnu@example.com', TEST_PASSWORD);

    expect(wrongPassword.statusCode).toBe(401);
    expect(unknownEmail.statusCode).toBe(401);
    expect(JSON.parse(wrongPassword.body)).toEqual(JSON.parse(unknownEmail.body));
    expect(JSON.parse(wrongPassword.body).error.code).toBe('INVALID_CREDENTIALS');
  });

  it('returns 401 on /me without a valid session', async () => {
    expect((await me()).statusCode).toBe(401);
    const res = await me('miam_session=jeton-invalide');
    expect(res.statusCode).toBe(401);
    expect(JSON.parse(res.body).error.code).toBe('UNAUTHORIZED');
  });

  it('rejects an expired session', async () => {
    const res = await register();
    const cookie = extractSessionCookie(res.headers['set-cookie']);
    await prisma.session.updateMany({ data: { expiresAt: new Date(Date.now() - 1000) } });

    const res401 = await me(cookie);
    expect(res401.statusCode).toBe(401);
    expect(String(res401.headers['set-cookie'])).toContain('miam_session=;');
    expect(await prisma.session.count()).toBe(0);
  });

  it('logs out and invalidates the session', async () => {
    const res = await register();
    const cookie = extractSessionCookie(res.headers['set-cookie']);

    const logoutRes = await app.inject({
      method: 'POST',
      url: '/api/auth/logout',
      headers: { cookie },
    });
    expect(logoutRes.statusCode).toBe(204);
    expect(String(logoutRes.headers['set-cookie'])).toContain('miam_session=;');

    expect((await me(cookie)).statusCode).toBe(401);
  });

  it('protects business routes', async () => {
    for (const url of ['/api/recipes', '/api/tags', '/api/planning?weekStart=2026-11-02']) {
      const res = await app.inject({ method: 'GET', url });
      expect(res.statusCode).toBe(401);
    }
    const health = await app.inject({ method: 'GET', url: '/api/health' });
    expect(health.statusCode).toBe(200);
  });
});
