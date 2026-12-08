import { z } from 'zod';

export const TAG_COLOR_KEYS = ['maison', 'sain', 'rapide', 'vegetarien', 'festif', 'neutral'] as const;

export const tagColorKeySchema = z.enum(TAG_COLOR_KEYS);

export type TagColorKey = z.infer<typeof tagColorKeySchema>;

export const createTagSchema = z.object({
  name: z.string().trim().min(1, 'Le nom du tag est requis').max(30, 'Le nom est trop long'),
  colorKey: tagColorKeySchema,
});

export const updateTagSchema = createTagSchema.partial();

export type CreateTagInput = z.infer<typeof createTagSchema>;
export type UpdateTagInput = z.infer<typeof updateTagSchema>;
