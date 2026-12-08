import { z } from 'zod';
import { mealTypeSchema } from './meal-type.js';
import { isValidDateString } from '../date/week.js';

export const dateStringSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date invalide (format attendu AAAA-MM-JJ)')
  .refine(isValidDateString, { message: 'Date invalide.' });

export const weekStartQuerySchema = z.object({
  weekStart: dateStringSchema,
});

export const createPlannedMealSchema = z.object({
  date: dateStringSchema,
  mealType: mealTypeSchema,
  recipeId: z.string().min(1, 'La recette est requise'),
  multiplier: z.number().int().min(1, 'Minimum 1').max(20, 'Maximum 20').default(1),
});

export const updatePlannedMealSchema = z
  .object({
    date: dateStringSchema.optional(),
    mealType: mealTypeSchema.optional(),
    multiplier: z.number().int().min(1, 'Minimum 1').max(20, 'Maximum 20').optional(),
  })
  .refine((data) => Object.keys(data).length > 0, { message: 'Aucune modification fournie.' });

export type WeekStartQuery = z.infer<typeof weekStartQuerySchema>;
export type CreatePlannedMealInput = z.infer<typeof createPlannedMealSchema>;
export type UpdatePlannedMealInput = z.infer<typeof updatePlannedMealSchema>;
