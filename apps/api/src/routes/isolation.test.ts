import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../app.js';
import { prisma } from '../lib/prisma.js';
import {
  type AuthenticatedInject,
  createAuthenticatedUser,
  resetDb,
  validRecipePayload,
} from '../test/helpers.js';

const WEEK = '2026-11-02';

describe('data isolation between users', () => {
  let app: FastifyInstance;
  let alice: AuthenticatedInject;
  let bob: AuthenticatedInject;
  let aliceRecipeId: string;
  let aliceTagId: string;
  let aliceMealId: string;

  beforeEach(async () => {
    await resetDb();
    app = await buildApp();
    ({ inject: alice } = await createAuthenticatedUser(app, 'alice@example.com'));
    ({ inject: bob } = await createAuthenticatedUser(app, 'bob@example.com'));

    const tagRes = await alice({
      method: 'POST',
      url: '/api/tags',
      payload: { name: 'Maison', colorKey: 'maison' },
    });
    aliceTagId = JSON.parse(tagRes.body).id;

    const recipeRes = await alice({
      method: 'POST',
      url: '/api/recipes',
      payload: validRecipePayload({ name: "Gratin d'Alice", tagIds: [aliceTagId] }),
    });
    aliceRecipeId = JSON.parse(recipeRes.body).id;

    const mealRes = await alice({
      method: 'POST',
      url: '/api/planning',
      payload: { date: WEEK, mealType: 'DINNER', recipeId: aliceRecipeId },
    });
    aliceMealId = JSON.parse(mealRes.body).id;
  });

  afterEach(async () => {
    await app.close();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("does not list another user's recipes, tags or planning", async () => {
    const recipes = await bob({ method: 'GET', url: '/api/recipes' });
    const tags = await bob({ method: 'GET', url: '/api/tags' });
    const planning = await bob({ method: 'GET', url: `/api/planning?weekStart=${WEEK}` });
    const shopping = await bob({ method: 'GET', url: `/api/shopping-list?weekStart=${WEEK}` });

    expect(JSON.parse(recipes.body)).toEqual([]);
    expect(JSON.parse(tags.body)).toEqual([]);
    expect(JSON.parse(planning.body)).toEqual([]);
    expect(JSON.parse(shopping.body)).toEqual([]);

    const aliceRecipes = await alice({ method: 'GET', url: '/api/recipes' });
    expect(JSON.parse(aliceRecipes.body)).toHaveLength(1);
  });

  it("returns 404 when reading, editing or deleting another user's recipe", async () => {
    const get = await bob({ method: 'GET', url: `/api/recipes/${aliceRecipeId}` });
    const put = await bob({
      method: 'PUT',
      url: `/api/recipes/${aliceRecipeId}`,
      payload: validRecipePayload({ name: 'Volé' }),
    });
    const del = await bob({ method: 'DELETE', url: `/api/recipes/${aliceRecipeId}` });

    expect([get.statusCode, put.statusCode, del.statusCode]).toEqual([404, 404, 404]);
    const recipe = await prisma.recipe.findUniqueOrThrow({ where: { id: aliceRecipeId } });
    expect(recipe.name).toBe("Gratin d'Alice");
  });

  it("cannot plan another user's recipe or touch their planned meals", async () => {
    const create = await bob({
      method: 'POST',
      url: '/api/planning',
      payload: { date: WEEK, mealType: 'LUNCH', recipeId: aliceRecipeId },
    });
    const update = await bob({
      method: 'PUT',
      url: `/api/planning/${aliceMealId}`,
      payload: { multiplier: 3 },
    });
    const del = await bob({ method: 'DELETE', url: `/api/planning/${aliceMealId}` });

    expect([create.statusCode, update.statusCode, del.statusCode]).toEqual([404, 404, 404]);
  });

  it("cannot use, edit or delete another user's tags", async () => {
    const recipe = await bob({
      method: 'POST',
      url: '/api/recipes',
      payload: validRecipePayload({ tagIds: [aliceTagId] }),
    });
    const update = await bob({
      method: 'PUT',
      url: `/api/tags/${aliceTagId}`,
      payload: { name: 'Renommé' },
    });
    const del = await bob({ method: 'DELETE', url: `/api/tags/${aliceTagId}` });

    expect([recipe.statusCode, update.statusCode, del.statusCode]).toEqual([404, 404, 404]);
  });

  it('allows the same tag name for two different users', async () => {
    const res = await bob({
      method: 'POST',
      url: '/api/tags',
      payload: { name: 'Maison', colorKey: 'maison' },
    });
    expect(res.statusCode).toBe(201);
  });

  it('keeps shopping list checks separate per user', async () => {
    await bob({
      method: 'POST',
      url: '/api/recipes',
      payload: validRecipePayload({ name: 'Omelette de Bob' }),
    }).then(async (res) =>
      bob({
        method: 'POST',
        url: '/api/planning',
        payload: { date: WEEK, mealType: 'BREAKFAST', recipeId: JSON.parse(res.body).id },
      }),
    );

    await alice({
      method: 'PATCH',
      url: '/api/shopping-list/items',
      payload: { weekStart: WEEK, ingredientName: 'Œufs', unit: 'pièce', checked: true },
    });

    const aliceList = JSON.parse(
      (await alice({ method: 'GET', url: `/api/shopping-list?weekStart=${WEEK}` })).body,
    );
    const bobList = JSON.parse(
      (await bob({ method: 'GET', url: `/api/shopping-list?weekStart=${WEEK}` })).body,
    );

    expect(aliceList[0]).toMatchObject({ ingredientName: 'œufs', checked: true });
    expect(bobList[0]).toMatchObject({ ingredientName: 'œufs', checked: false });
  });
});
