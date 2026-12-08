import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../app.js';
import { prisma } from '../lib/prisma.js';
import {
  type AuthenticatedInject,
  createAuthenticatedUser, resetDb } from '../test/helpers.js';

describe('tags routes', () => {
  let app: FastifyInstance;
  let inject: AuthenticatedInject;

  beforeEach(async () => {
    await resetDb();
    app = await buildApp();
    ({ inject } = await createAuthenticatedUser(app));
  });

  afterEach(async () => {
    await app.close();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('creates a tag', async () => {
    const res = await inject({
      method: 'POST',
      url: '/api/tags',
      payload: { name: 'Maison', colorKey: 'maison' },
    });
    expect(res.statusCode).toBe(201);
    expect(JSON.parse(res.body)).toMatchObject({ name: 'Maison', colorKey: 'maison' });
  });

  it('rejects an unknown colorKey', async () => {
    const res = await inject({
      method: 'POST',
      url: '/api/tags',
      payload: { name: 'Exotique', colorKey: 'rose-pastel' },
    });
    expect(res.statusCode).toBe(400);
    expect(JSON.parse(res.body).error.code).toBe('VALIDATION_ERROR');
  });

  it('returns 409 for a duplicate tag name', async () => {
    await inject({ method: 'POST', url: '/api/tags', payload: { name: 'Sain', colorKey: 'sain' } });
    const res = await inject({
      method: 'POST',
      url: '/api/tags',
      payload: { name: 'Sain', colorKey: 'sain' },
    });
    expect(res.statusCode).toBe(409);
    expect(JSON.parse(res.body).error.code).toBe('CONFLICT');
  });

  it('returns 404 when updating an unknown tag', async () => {
    const res = await inject({
      method: 'PUT',
      url: '/api/tags/unknown-id',
      payload: { name: 'X', colorKey: 'neutral' },
    });
    expect(res.statusCode).toBe(404);
  });

  it('deletes a tag', async () => {
    const createRes = await inject({
      method: 'POST',
      url: '/api/tags',
      payload: { name: 'Rapide', colorKey: 'rapide' },
    });
    const { id } = JSON.parse(createRes.body);

    const deleteRes = await inject({ method: 'DELETE', url: `/api/tags/${id}` });
    expect(deleteRes.statusCode).toBe(204);

    const listRes = await inject({ method: 'GET', url: '/api/tags' });
    expect(JSON.parse(listRes.body)).toHaveLength(0);
  });
});
