import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../app.js';
import { prisma } from '../lib/prisma.js';
import {
  type AuthenticatedInject,
  createAuthenticatedUser, resetDb, validRecipePayload } from '../test/helpers.js';

describe('planning routes', () => {
  let app: FastifyInstance;
  let inject: AuthenticatedInject;
  let recipeId: string;

  beforeEach(async () => {
    await resetDb();
    app = await buildApp();
    ({ inject } = await createAuthenticatedUser(app));
    const res = await inject({
      method: 'POST',
      url: '/api/recipes',
      payload: validRecipePayload(),
    });
    recipeId = JSON.parse(res.body).id;
  });

  afterEach(async () => {
    await app.close();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('rejects a missing weekStart', async () => {
    const res = await inject({ method: 'GET', url: '/api/planning' });
    expect(res.statusCode).toBe(400);
  });

  it('creates a planned meal with the recipe embedded', async () => {
    const res = await inject({
      method: 'POST',
      url: '/api/planning',
      payload: { date: '2026-11-02', mealType: 'BREAKFAST', recipeId },
    });
    expect(res.statusCode).toBe(201);
    const body = JSON.parse(res.body);
    expect(body.multiplier).toBe(1);
    expect(body.recipe.id).toBe(recipeId);
  });

  it('rejects an unknown recipeId', async () => {
    const res = await inject({
      method: 'POST',
      url: '/api/planning',
      payload: { date: '2026-11-02', mealType: 'BREAKFAST', recipeId: 'unknown-id' },
    });
    expect(res.statusCode).toBe(404);
  });

  it('rejects a multiplier out of range', async () => {
    const res = await inject({
      method: 'POST',
      url: '/api/planning',
      payload: { date: '2026-11-02', mealType: 'BREAKFAST', recipeId, multiplier: 0 },
    });
    expect(res.statusCode).toBe(400);
  });

  it('allows several meals on the same slot', async () => {
    const first = await inject({
      method: 'POST',
      url: '/api/planning',
      payload: { date: '2026-11-05', mealType: 'LUNCH', recipeId },
    });
    const second = await inject({
      method: 'POST',
      url: '/api/planning',
      payload: { date: '2026-11-05', mealType: 'LUNCH', recipeId },
    });
    expect(first.statusCode).toBe(201);
    expect(second.statusCode).toBe(201);

    const list = await inject({ method: 'GET', url: '/api/planning?weekStart=2026-11-02' });
    expect(JSON.parse(list.body)).toHaveLength(2);
  });

  it('only returns meals within the requested week', async () => {
    await inject({
      method: 'POST',
      url: '/api/planning',
      payload: { date: '2026-11-02', mealType: 'BREAKFAST', recipeId },
    });
    await inject({
      method: 'POST',
      url: '/api/planning',
      payload: { date: '2026-11-09', mealType: 'BREAKFAST', recipeId }, // semaine suivante
    });

    const res = await inject({ method: 'GET', url: '/api/planning?weekStart=2026-11-02' });
    const body = JSON.parse(res.body);
    expect(body).toHaveLength(1);
    expect(body[0].date).toBe('2026-11-02');
  });

  it('moves a planned meal to another date and mealType', async () => {
    const createRes = await inject({
      method: 'POST',
      url: '/api/planning',
      payload: { date: '2026-11-02', mealType: 'BREAKFAST', recipeId },
    });
    const created = JSON.parse(createRes.body);

    const moveRes = await inject({
      method: 'PUT',
      url: `/api/planning/${created.id}`,
      payload: { date: '2026-11-03', mealType: 'DINNER' },
    });
    expect(moveRes.statusCode).toBe(200);
    const moved = JSON.parse(moveRes.body);
    expect(moved.date).toBe('2026-11-03');
    expect(moved.mealType).toBe('DINNER');
  });

  it('updates only the multiplier', async () => {
    const createRes = await inject({
      method: 'POST',
      url: '/api/planning',
      payload: { date: '2026-11-02', mealType: 'BREAKFAST', recipeId },
    });
    const created = JSON.parse(createRes.body);

    const res = await inject({
      method: 'PUT',
      url: `/api/planning/${created.id}`,
      payload: { multiplier: 3 },
    });
    expect(res.statusCode).toBe(200);
    const updated = JSON.parse(res.body);
    expect(updated.multiplier).toBe(3);
    expect(updated.date).toBe('2026-11-02');
  });

  it('rejects an empty update payload', async () => {
    const createRes = await inject({
      method: 'POST',
      url: '/api/planning',
      payload: { date: '2026-11-02', mealType: 'BREAKFAST', recipeId },
    });
    const created = JSON.parse(createRes.body);

    const res = await inject({ method: 'PUT', url: `/api/planning/${created.id}`, payload: {} });
    expect(res.statusCode).toBe(400);
  });

  it('returns 404 when updating an unknown planned meal', async () => {
    const res = await inject({
      method: 'PUT',
      url: '/api/planning/unknown-id',
      payload: { multiplier: 2 },
    });
    expect(res.statusCode).toBe(404);
  });

  it('removes a planned meal', async () => {
    const createRes = await inject({
      method: 'POST',
      url: '/api/planning',
      payload: { date: '2026-11-02', mealType: 'BREAKFAST', recipeId },
    });
    const created = JSON.parse(createRes.body);

    const deleteRes = await inject({ method: 'DELETE', url: `/api/planning/${created.id}` });
    expect(deleteRes.statusCode).toBe(204);

    const list = await inject({ method: 'GET', url: '/api/planning?weekStart=2026-11-02' });
    expect(JSON.parse(list.body)).toHaveLength(0);
  });

  it('returns 404 when deleting an unknown planned meal', async () => {
    const res = await inject({ method: 'DELETE', url: '/api/planning/unknown-id' });
    expect(res.statusCode).toBe(404);
  });
});
