import { z } from 'zod';
import { dateStringSchema } from './planning.js';

export const updateShoppingListItemSchema = z.object({
  weekStart: dateStringSchema,
  ingredientName: z.string().trim().min(1, "Le nom de l'ingrédient est requis"),
  unit: z.string().trim().min(1, "L'unité est requise"),
  checked: z.boolean(),
});

export type UpdateShoppingListItemInput = z.infer<typeof updateShoppingListItemSchema>;
