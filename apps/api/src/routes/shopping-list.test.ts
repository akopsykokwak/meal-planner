import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../app.js';
import { prisma } from '../lib/prisma.js';
import {
  type AuthenticatedInject,
  createAuthenticatedUser, resetDb, validRecipePayload } from '../test/helpers.js';

describe('shopping list routes', () => {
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

  async function createRecipe(ingredients: { name: string; quantity: number; unit: string }[]) {
    const res = await inject({
      method: 'POST',
      url: '/api/recipes',
      payload: validRecipePayload({ ingredients }),
    });
    return JSON.parse(res.body) as { id: string };
  }

  async function planMeal(date: string, mealType: string, recipeId: string, multiplier = 1) {
    await inject({
      method: 'POST',
      url: '/api/planning',
      payload: { date, mealType, recipeId, multiplier },
    });
  }

  it('rejects a missing weekStart', async () => {
    const res = await inject({ method: 'GET', url: '/api/shopping-list' });
    expect(res.statusCode).toBe(400);
  });

  it('returns an empty list for a week with no planned meals', async () => {
    const res = await inject({ method: 'GET', url: '/api/shopping-list?weekStart=2026-11-02' });
    expect(res.statusCode).toBe(200);
    expect(JSON.parse(res.body)).toEqual([]);
  });

  it('aggregates ingredients shared across several planned meals, unchecked by default', async () => {
    const recipeA = await createRecipe([{ name: 'Tomates', quantity: 2, unit: 'pièce' }]);
    const recipeB = await createRecipe([{ name: 'tomates', quantity: 1, unit: 'pièce' }]);
    await planMeal('2026-11-02', 'LUNCH', recipeA.id);
    await planMeal('2026-11-03', 'DINNER', recipeB.id);

    const res = await inject({ method: 'GET', url: '/api/shopping-list?weekStart=2026-11-02' });
    const body = JSON.parse(res.body);
    expect(body).toEqual([
      {
        ingredientName: 'tomates',
        unit: 'pièce',
        displayName: 'Tomates',
        quantity: 3,
        checked: false,
      },
    ]);
  });

  it('applies the planned meal multiplier', async () => {
    const recipe = await createRecipe([{ name: 'Œufs', quantity: 2, unit: 'pièce' }]);
    await planMeal('2026-11-02', 'BREAKFAST', recipe.id, 3);

    const res = await inject({ method: 'GET', url: '/api/shopping-list?weekStart=2026-11-02' });
    const body = JSON.parse(res.body);
    expect(body[0].quantity).toBe(6);
  });

  it('only includes meals within the requested week', async () => {
    const recipe = await createRecipe([{ name: 'Farine', quantity: 200, unit: 'g' }]);
    await planMeal('2026-11-02', 'BREAKFAST', recipe.id);
    await planMeal('2026-11-09', 'BREAKFAST', recipe.id); // semaine suivante

    const res = await inject({ method: 'GET', url: '/api/shopping-list?weekStart=2026-11-02' });
    const body = JSON.parse(res.body);
    expect(body[0].quantity).toBe(200);
  });

  it('toggles the checked state and persists it', async () => {
    const recipe = await createRecipe([{ name: 'Beurre', quantity: 30, unit: 'g' }]);
    await planMeal('2026-11-02', 'BREAKFAST', recipe.id);

    const patchRes = await inject({
      method: 'PATCH',
      url: '/api/shopping-list/items',
      payload: { weekStart: '2026-11-02', ingredientName: 'Beurre', unit: 'g', checked: true },
    });
    expect(patchRes.statusCode).toBe(200);

    const getRes = await inject({ method: 'GET', url: '/api/shopping-list?weekStart=2026-11-02' });
    expect(JSON.parse(getRes.body)[0].checked).toBe(true);

    await inject({
      method: 'PATCH',
      url: '/api/shopping-list/items',
      payload: { weekStart: '2026-11-02', ingredientName: 'Beurre', unit: 'g', checked: false },
    });
    const getRes2 = await inject({ method: 'GET', url: '/api/shopping-list?weekStart=2026-11-02' });
    expect(JSON.parse(getRes2.body)[0].checked).toBe(false);
  });

  it('rejects an invalid PATCH payload', async () => {
    const res = await inject({
      method: 'PATCH',
      url: '/api/shopping-list/items',
      payload: { weekStart: 'not-a-date', ingredientName: '', unit: 'g', checked: true },
    });
    expect(res.statusCode).toBe(400);
  });
});
