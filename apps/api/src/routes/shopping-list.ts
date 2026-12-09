import type { FastifyInstance } from 'fastify';
import {
  aggregateShoppingList,
  getWeekDates,
  updateShoppingListItemSchema,
  weekStartQuerySchema,
} from 'shared';
import { prisma } from '../lib/prisma.js';
import { getHiddenMealTypes } from '../lib/preferences.js';
import { sendValidationError } from '../lib/validation.js';

export async function shoppingListRoutes(app: FastifyInstance) {
  app.get('/api/shopping-list', async (request, reply) => {
    const parsed = weekStartQuerySchema.safeParse(request.query);
    if (!parsed.success) return sendValidationError(reply, parsed.error);
    const { weekStart } = parsed.data;
    const dates = getWeekDates(weekStart);

    const meals = await prisma.plannedMeal.findMany({
      where: {
        userId: request.userId,
        date: { in: dates },
        mealType: { notIn: await getHiddenMealTypes(request.userId) },
      },
      include: { recipe: { include: { ingredients: true } } },
    });

    const ingredientInputs = meals.flatMap((meal) =>
      meal.recipe.ingredients.map((ingredient) => ({
        name: ingredient.name,
        quantity: ingredient.quantity,
        unit: ingredient.unit,
        multiplier: meal.multiplier,
      })),
    );

    const aggregated = aggregateShoppingList(ingredientInputs);

    const checks = await prisma.shoppingListItemCheck.findMany({
      where: { userId: request.userId, weekStart, checked: true },
    });
    const checkedKeys = new Set(checks.map((check) => `${check.ingredientName} ${check.unit}`));

    return aggregated.map((item) => ({
      ...item,
      checked: checkedKeys.has(`${item.ingredientName} ${item.unit}`),
    }));
  });

  app.patch('/api/shopping-list/items', async (request, reply) => {
    const parsed = updateShoppingListItemSchema.safeParse(request.body);
    if (!parsed.success) return sendValidationError(reply, parsed.error);
    const { weekStart, checked } = parsed.data;
    const ingredientName = parsed.data.ingredientName.trim().toLowerCase();
    const unit = parsed.data.unit.trim().toLowerCase();

    const item = await prisma.shoppingListItemCheck.upsert({
      where: {
        userId_weekStart_ingredientName_unit: { userId: request.userId, weekStart, ingredientName, unit },
      },
      create: { userId: request.userId, weekStart, ingredientName, unit, checked },
      update: { checked },
    });

    return item;
  });
}
