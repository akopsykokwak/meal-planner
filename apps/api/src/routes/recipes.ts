import type { FastifyInstance } from 'fastify';
import { Prisma } from '@prisma/client';
import { createRecipeSchema, recipeQuerySchema, updateRecipeSchema } from 'shared';
import { prisma } from '../lib/prisma.js';
import { NotFoundError } from '../lib/errors.js';
import { sendValidationError } from '../lib/validation.js';

const recipeInclude = {
  ingredients: { orderBy: { order: 'asc' } },
  steps: { orderBy: { order: 'asc' } },
  tags: { include: { tag: true } },
  _count: { select: { plannedMeals: true } },
} satisfies Prisma.RecipeInclude;

type RecipeWithRelations = Prisma.RecipeGetPayload<{ include: typeof recipeInclude }>;

function serializeRecipe(recipe: RecipeWithRelations) {
  return {
    id: recipe.id,
    name: recipe.name,
    emoji: recipe.emoji,
    photoUrl: recipe.photoUrl,
    prepMinutes: recipe.prepMinutes,
    cookMinutes: recipe.cookMinutes,
    servings: recipe.servings,
    mealType: recipe.mealType,
    ingredients: recipe.ingredients.map((ingredient) => ({
      id: ingredient.id,
      name: ingredient.name,
      quantity: ingredient.quantity,
      unit: ingredient.unit,
    })),
    steps: recipe.steps.map((step) => ({ id: step.id, text: step.text })),
    tags: recipe.tags.map(({ tag }) => ({ id: tag.id, name: tag.name, colorKey: tag.colorKey })),
    plannedMealsCount: recipe._count.plannedMeals,
    createdAt: recipe.createdAt,
    updatedAt: recipe.updatedAt,
  };
}

async function assertTagsExist(tagIds: string[], userId: string) {
  if (tagIds.length === 0) return;
  const count = await prisma.tag.count({ where: { id: { in: tagIds }, userId } });
  if (count !== tagIds.length) {
    throw new NotFoundError('Un ou plusieurs tags sont introuvables.');
  }
}

export async function recipeRoutes(app: FastifyInstance) {
  app.get('/api/recipes', async (request, reply) => {
    const parsed = recipeQuerySchema.safeParse(request.query);
    if (!parsed.success) return sendValidationError(reply, parsed.error);
    const { search, tag, mealType } = parsed.data;

    const where: Prisma.RecipeWhereInput = { userId: request.userId };
    if (search) where.name = { contains: search, mode: 'insensitive' };
    if (mealType) where.mealType = mealType;
    if (tag) where.tags = { some: { tag: { name: tag, userId: request.userId } } };

    const recipes = await prisma.recipe.findMany({
      where,
      include: recipeInclude,
      orderBy: { name: 'asc' },
    });
    return recipes.map(serializeRecipe);
  });

  app.get('/api/recipes/:id', async (request) => {
    const { id } = request.params as { id: string };
    const recipe = await prisma.recipe.findFirst({
      where: { id, userId: request.userId },
      include: recipeInclude,
    });
    if (!recipe) throw new NotFoundError('Recette introuvable.');
    return serializeRecipe(recipe);
  });

  app.post('/api/recipes', async (request, reply) => {
    const parsed = createRecipeSchema.safeParse(request.body);
    if (!parsed.success) return sendValidationError(reply, parsed.error);
    const data = parsed.data;

    await assertTagsExist(data.tagIds, request.userId);

    const recipe = await prisma.recipe.create({
      data: {
        userId: request.userId,
        name: data.name,
        emoji: data.emoji,
        photoUrl: data.photoUrl ?? null,
        prepMinutes: data.prepMinutes ?? null,
        cookMinutes: data.cookMinutes ?? null,
        servings: data.servings ?? null,
        mealType: data.mealType,
        ingredients: {
          create: data.ingredients.map((ingredient, index) => ({ ...ingredient, order: index })),
        },
        steps: {
          create: data.steps.map((step, index) => ({ text: step.text, order: index })),
        },
        tags: {
          create: data.tagIds.map((tagId) => ({ tag: { connect: { id: tagId } } })),
        },
      },
      include: recipeInclude,
    });

    return reply.status(201).send(serializeRecipe(recipe));
  });

  app.put('/api/recipes/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const parsed = updateRecipeSchema.safeParse(request.body);
    if (!parsed.success) return sendValidationError(reply, parsed.error);
    const data = parsed.data;

    const existing = await prisma.recipe.findFirst({ where: { id, userId: request.userId } });
    if (!existing) throw new NotFoundError('Recette introuvable.');

    await assertTagsExist(data.tagIds, request.userId);

    const updated = await prisma.$transaction(async (tx) => {
      await tx.recipeIngredient.deleteMany({ where: { recipeId: id } });
      await tx.recipeStep.deleteMany({ where: { recipeId: id } });
      await tx.recipeTag.deleteMany({ where: { recipeId: id } });
      return tx.recipe.update({
        where: { id },
        data: {
          name: data.name,
          emoji: data.emoji,
          photoUrl: data.photoUrl ?? null,
          prepMinutes: data.prepMinutes ?? null,
          cookMinutes: data.cookMinutes ?? null,
          servings: data.servings ?? null,
          mealType: data.mealType,
          ingredients: {
            create: data.ingredients.map((ingredient, index) => ({ ...ingredient, order: index })),
          },
          steps: {
            create: data.steps.map((step, index) => ({ text: step.text, order: index })),
          },
          tags: {
            create: data.tagIds.map((tagId) => ({ tag: { connect: { id: tagId } } })),
          },
        },
        include: recipeInclude,
      });
    });

    return serializeRecipe(updated);
  });

  app.delete('/api/recipes/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const existing = await prisma.recipe.findFirst({ where: { id, userId: request.userId } });
    if (!existing) throw new NotFoundError('Recette introuvable.');
    await prisma.recipe.delete({ where: { id } });
    return reply.status(204).send();
  });
}
