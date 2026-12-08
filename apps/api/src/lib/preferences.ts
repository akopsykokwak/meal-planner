import type { MealType } from '@prisma/client';
import { prisma } from './prisma.js';

/** Types de repas masqués par l'utilisateur : exclus du planning et de la liste de courses. */
export async function getHiddenMealTypes(userId: string): Promise<MealType[]> {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: { hiddenMealTypes: true },
  });
  return user.hiddenMealTypes;
}
