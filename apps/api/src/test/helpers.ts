import type { FastifyInstance, InjectOptions } from 'fastify';
import { prisma } from '../lib/prisma.js';
import { SESSION_COOKIE } from '../lib/session.js';

export async function resetDb() {
  await prisma.shoppingListItemCheck.deleteMany();
  await prisma.plannedMeal.deleteMany();
  await prisma.recipeTag.deleteMany();
  await prisma.recipeStep.deleteMany();
  await prisma.recipeIngredient.deleteMany();
  await prisma.recipe.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.session.deleteMany();
  await prisma.user.deleteMany();
}

export const TEST_PASSWORD = 'motdepasse-test';

export function extractSessionCookie(setCookie: string | string[] | undefined): string {
  const headers = Array.isArray(setCookie) ? setCookie : setCookie ? [setCookie] : [];
  const header = headers.find((value) => value.startsWith(`${SESSION_COOKIE}=`));
  if (!header) throw new Error('Cookie de session absent de la réponse.');
  return header.split(';')[0]!;
}

export type AuthenticatedInject = (options: InjectOptions) => ReturnType<FastifyInstance['inject']>;

export async function createAuthenticatedUser(app: FastifyInstance, email = 'camille@example.com') {
  const res = await app.inject({
    method: 'POST',
    url: '/api/auth/register',
    payload: { email, password: TEST_PASSWORD, passwordConfirmation: TEST_PASSWORD },
  });
  if (res.statusCode !== 201) throw new Error(`Inscription impossible : ${res.body}`);
  const user = JSON.parse(res.body) as { id: string; email: string };
  const cookie = extractSessionCookie(res.headers['set-cookie']);
  const inject: AuthenticatedInject = (options) =>
    app.inject({ ...options, headers: { ...options.headers, cookie } });
  return { ...user, cookie, inject };
}

export function validRecipePayload(overrides: Record<string, unknown> = {}) {
  return {
    name: 'Recette test',
    emoji: '🍳',
    mealType: 'BREAKFAST',
    tagIds: [],
    ingredients: [{ name: 'Œufs', quantity: 2, unit: 'pièce' }],
    steps: [{ text: 'Cuire' }],
    ...overrides,
  };
}
