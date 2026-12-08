import { prisma } from '../lib/prisma.js';

export async function resetDb() {
  await prisma.shoppingListItemCheck.deleteMany();
  await prisma.plannedMeal.deleteMany();
  await prisma.recipeTag.deleteMany();
  await prisma.recipeStep.deleteMany();
  await prisma.recipeIngredient.deleteMany();
  await prisma.recipe.deleteMany();
  await prisma.tag.deleteMany();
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
