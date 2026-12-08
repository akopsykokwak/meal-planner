import type { FastifyInstance } from 'fastify';
import { Prisma } from '@prisma/client';
import { createPlannedMealSchema, getWeekDates, updatePlannedMealSchema, weekStartQuerySchema } from 'shared';
import { prisma } from '../lib/prisma.js';
import { getHiddenMealTypes } from '../lib/preferences.js';
import { NotFoundError } from '../lib/errors.js';
import { sendValidationError } from '../lib/validation.js';

const plannedMealInclude = {
  recipe: {
    select: {
      id: true,
      name: true,
      emoji: true,
      photoUrl: true,
      mealType: true,
      tags: { include: { tag: true } },
    },
  },
} satisfies Prisma.PlannedMealInclude;

type PlannedMealWithRecipe = Prisma.PlannedMealGetPayload<{ include: typeof plannedMealInclude }>;

function serializePlannedMeal(meal: PlannedMealWithRecipe) {
  return {
    id: meal.id,
    date: meal.date,
    mealType: meal.mealType,
    multiplier: meal.multiplier,
    recipe: {
      id: meal.recipe.id,
      name: meal.recipe.name,
      emoji: meal.recipe.emoji,
      photoUrl: meal.recipe.photoUrl,
      mealType: meal.recipe.mealType,
      tags: meal.recipe.tags.map(({ tag }) => ({ id: tag.id, name: tag.name, colorKey: tag.colorKey })),
    },
  };
}

export async function planningRoutes(app: FastifyInstance) {
  app.get('/api/planning', async (request, reply) => {
    const parsed = weekStartQuerySchema.safeParse(request.query);
    if (!parsed.success) return sendValidationError(reply, parsed.error);

    const dates = getWeekDates(parsed.data.weekStart);
    const meals = await prisma.plannedMeal.findMany({
      where: {
        userId: request.userId,
        date: { in: dates },
        mealType: { notIn: await getHiddenMealTypes(request.userId) },
      },
      include: plannedMealInclude,
      orderBy: { createdAt: 'asc' },
    });
    return meals.map(serializePlannedMeal);
  });

  app.post('/api/planning', async (request, reply) => {
    const parsed = createPlannedMealSchema.safeParse(request.body);
    if (!parsed.success) return sendValidationError(reply, parsed.error);
    const data = parsed.data;

    const recipe = await prisma.recipe.findFirst({
      where: { id: data.recipeId, userId: request.userId },
    });
    if (!recipe) throw new NotFoundError('Recette introuvable.');

    const meal = await prisma.plannedMeal.create({
      data: {
        userId: request.userId,
        date: data.date,
        mealType: data.mealType,
        multiplier: data.multiplier,
        recipeId: data.recipeId,
      },
      include: plannedMealInclude,
    });
    return reply.status(201).send(serializePlannedMeal(meal));
  });

  app.put('/api/planning/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const parsed = updatePlannedMealSchema.safeParse(request.body);
    if (!parsed.success) return sendValidationError(reply, parsed.error);

    const existing = await prisma.plannedMeal.findFirst({ where: { id, userId: request.userId } });
    if (!existing) throw new NotFoundError('Repas planifié introuvable.');

    const meal = await prisma.plannedMeal.update({
      where: { id },
      data: parsed.data,
      include: plannedMealInclude,
    });
    return serializePlannedMeal(meal);
  });

  app.delete('/api/planning/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const existing = await prisma.plannedMeal.findFirst({ where: { id, userId: request.userId } });
    if (!existing) throw new NotFoundError('Repas planifié introuvable.');
    await prisma.plannedMeal.delete({ where: { id } });
    return reply.status(204).send();
  });
}
