import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../app.js';
import { prisma } from '../lib/prisma.js';
import {
  type AuthenticatedInject,
  createAuthenticatedUser, resetDb, validRecipePayload } from '../test/helpers.js';

describe('recipes routes', () => {
  let app: FastifyInstance;
  let inject: AuthenticatedInject;
  let userId: string;

  beforeEach(async () => {
    await resetDb();
    app = await buildApp();
    ({ inject, id: userId } = await createAuthenticatedUser(app));
  });

  afterEach(async () => {
    await app.close();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  async function createTag(name = 'Maison', colorKey = 'maison') {
    const res = await inject({ method: 'POST', url: '/api/tags', payload: { name, colorKey } });
    return JSON.parse(res.body) as { id: string };
  }

  it('creates a recipe with ingredients, steps and tags', async () => {
    const tag = await createTag();
    const res = await inject({
      method: 'POST',
      url: '/api/recipes',
      payload: validRecipePayload({ name: 'Soupe', tagIds: [tag.id] }),
    });
    expect(res.statusCode).toBe(201);
    const body = JSON.parse(res.body);
    expect(body.name).toBe('Soupe');
    expect(body.ingredients).toHaveLength(1);
    expect(body.tags).toEqual([{ id: tag.id, name: 'Maison', colorKey: 'maison' }]);
    expect(body.plannedMealsCount).toBe(0);
  });

  it('rejects a recipe without ingredients', async () => {
    const res = await inject({
      method: 'POST',
      url: '/api/recipes',
      payload: validRecipePayload({ ingredients: [] }),
    });
    expect(res.statusCode).toBe(400);
    expect(JSON.parse(res.body).error.code).toBe('VALIDATION_ERROR');
  });

  it('rejects an unknown tagId', async () => {
    const res = await inject({
      method: 'POST',
      url: '/api/recipes',
      payload: validRecipePayload({ tagIds: ['unknown-id'] }),
    });
    expect(res.statusCode).toBe(404);
  });

  it('returns 404 for an unknown recipe', async () => {
    const res = await inject({ method: 'GET', url: '/api/recipes/unknown-id' });
    expect(res.statusCode).toBe(404);
  });

  it('filters recipes by mealType and search', async () => {
    await inject({
      method: 'POST',
      url: '/api/recipes',
      payload: validRecipePayload({ name: 'Œufs brouillés', mealType: 'BREAKFAST' }),
    });
    await inject({
      method: 'POST',
      url: '/api/recipes',
      payload: validRecipePayload({ name: 'Pâtes carbonara', mealType: 'DINNER' }),
    });

    const byMealType = await inject({ method: 'GET', url: '/api/recipes?mealType=DINNER' });
    expect(JSON.parse(byMealType.body)).toHaveLength(1);

    const bySearch = await inject({ method: 'GET', url: '/api/recipes?search=Pâtes' });
    const searchResults = JSON.parse(bySearch.body);
    expect(searchResults).toHaveLength(1);
    expect(searchResults[0].name).toBe('Pâtes carbonara');

    const byLowercase = await inject({ method: 'GET', url: '/api/recipes?search=carbo' });
    expect(JSON.parse(byLowercase.body)).toHaveLength(1);
    const byUppercase = await inject({ method: 'GET', url: '/api/recipes?search=PÂTES' });
    expect(JSON.parse(byUppercase.body)).toHaveLength(1);
  });

  it('updates a recipe, replacing its ingredients and steps', async () => {
    const createRes = await inject({
      method: 'POST',
      url: '/api/recipes',
      payload: validRecipePayload(),
    });
    const created = JSON.parse(createRes.body);

    const updateRes = await inject({
      method: 'PUT',
      url: `/api/recipes/${created.id}`,
      payload: validRecipePayload({
        name: 'Recette modifiée',
        ingredients: [{ name: 'Farine', quantity: 200, unit: 'g' }],
      }),
    });

    expect(updateRes.statusCode).toBe(200);
    const updated = JSON.parse(updateRes.body);
    expect(updated.name).toBe('Recette modifiée');
    expect(updated.ingredients).toEqual([
      expect.objectContaining({ name: 'Farine', quantity: 200, unit: 'g' }),
    ]);
  });

  it('returns 404 when updating an unknown recipe', async () => {
    const res = await inject({
      method: 'PUT',
      url: '/api/recipes/unknown-id',
      payload: validRecipePayload(),
    });
    expect(res.statusCode).toBe(404);
  });

  it('deletes a recipe and cascades planned meals', async () => {
    const createRes = await inject({
      method: 'POST',
      url: '/api/recipes',
      payload: validRecipePayload(),
    });
    const created = JSON.parse(createRes.body);
    await prisma.plannedMeal.create({
      data: { userId, date: '2026-11-02', mealType: 'BREAKFAST', recipeId: created.id },
    });

    const deleteRes = await inject({ method: 'DELETE', url: `/api/recipes/${created.id}` });
    expect(deleteRes.statusCode).toBe(204);

    const plannedCount = await prisma.plannedMeal.count();
    expect(plannedCount).toBe(0);
  });
});
