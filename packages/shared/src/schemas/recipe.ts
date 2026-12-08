import { z } from 'zod';
import { mealTypeSchema } from './meal-type.js';

export const recipeIngredientInputSchema = z.object({
  name: z.string().trim().min(1, "Le nom de l'ingrédient est requis"),
  quantity: z.number().positive('La quantité doit être positive'),
  unit: z.string().trim().min(1, "L'unité est requise"),
});

export const recipeStepInputSchema = z.object({
  text: z.string().trim().min(1, "L'étape ne peut pas être vide"),
});

export const createRecipeSchema = z.object({
  name: z.string().trim().min(1, 'Le nom est requis').max(120, 'Le nom est trop long'),
  emoji: z.string().trim().min(1, "L'emoji est requis").max(8, 'Emoji invalide'),
  photoUrl: z.string().trim().min(1).nullish(),
  prepMinutes: z.number().int().min(0, 'Doit être positif ou nul').nullish(),
  cookMinutes: z.number().int().min(0, 'Doit être positif ou nul').nullish(),
  servings: z.number().int().positive('Doit être supérieur à 0').nullish(),
  mealType: mealTypeSchema,
  tagIds: z.array(z.string()).default([]),
  ingredients: z.array(recipeIngredientInputSchema).min(1, 'Ajoutez au moins un ingrédient'),
  steps: z.array(recipeStepInputSchema).min(1, 'Ajoutez au moins une étape'),
});

export const updateRecipeSchema = createRecipeSchema;

export const recipeQuerySchema = z.object({
  search: z.string().trim().min(1).optional(),
  tag: z.string().trim().min(1).optional(),
  mealType: mealTypeSchema.optional(),
});

export type CreateRecipeInput = z.infer<typeof createRecipeSchema>;
/** Valeurs du formulaire avant validation (`tagIds` peut manquer, complété par `.default`). */
export type CreateRecipeFormValues = z.input<typeof createRecipeSchema>;
export type UpdateRecipeInput = z.infer<typeof updateRecipeSchema>;
export type RecipeQuery = z.infer<typeof recipeQuerySchema>;
