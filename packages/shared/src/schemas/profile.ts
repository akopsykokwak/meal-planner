import { z } from 'zod';
import { MEAL_TYPES, mealTypeSchema } from './meal-type.js';
import { disabledNotificationsSchema } from '../notifications/notifications.js';
import {
  currentPasswordSchema,
  displayNameSchema,
  emailSchema,
  newPasswordSchema,
} from './user-fields.js';

export { DISPLAY_NAME_MAX_LENGTH, displayNameSchema } from './user-fields.js';

export const AVATAR_COLOR_KEYS = ['sage', 'sun', 'butter', 'mint', 'sky', 'rose'] as const;
export const avatarColorSchema = z.enum(AVATAR_COLOR_KEYS);
export type AvatarColorKey = z.infer<typeof avatarColorSchema>;

export const HOUSEHOLD_TYPES = ['SOLO', 'DUO', 'FAMILY'] as const;
export const householdTypeSchema = z.enum(HOUSEHOLD_TYPES);
export type HouseholdType = z.infer<typeof householdTypeSchema>;

export const HOUSEHOLD_TYPE_LABELS: Record<HouseholdType, string> = {
  SOLO: 'Solo',
  DUO: 'Duo',
  FAMILY: 'Famille',
};

export const FAMILY_SIZE_MIN = 3;
export const FAMILY_SIZE_MAX = 8;

/** Nombre de personnes imposé par le type de foyer (`null` pour Famille : réglable). */
export const FIXED_HOUSEHOLD_SIZE: Record<HouseholdType, number | null> = {
  SOLO: 1,
  DUO: 2,
  FAMILY: null,
};

export const WEEK_STARTS = ['MONDAY', 'SUNDAY'] as const;
export const weekStartSchema = z.enum(WEEK_STARTS);
export type WeekStartDay = z.infer<typeof weekStartSchema>;

export const WEEK_START_LABELS: Record<WeekStartDay, string> = {
  MONDAY: 'Lundi',
  SUNDAY: 'Dimanche',
};

export const hiddenMealTypesSchema = z
  .array(mealTypeSchema)
  .refine((types) => new Set(types).size === types.length, {
    message: 'Type de repas en double',
  })
  .refine((types) => types.length < MEAL_TYPES.length, {
    message: 'Au moins un type de repas doit rester affiché',
  });

const emojiSchema = z.string().trim().min(1, "L'emoji est requis").max(8, 'Emoji invalide');

export const updateProfileSchema = z
  .object({
    displayName: displayNameSchema.optional(),
    avatarEmoji: emojiSchema.nullable().optional(),
    avatarColor: avatarColorSchema.nullable().optional(),
    householdType: householdTypeSchema.optional(),
    householdSize: z.number().int().min(1).max(FAMILY_SIZE_MAX).optional(),
    weekStartsOn: weekStartSchema.optional(),
    hiddenMealTypes: hiddenMealTypesSchema.optional(),
    disabledNotifications: disabledNotificationsSchema.optional(),
  })
  .superRefine((data, ctx) => {
    if (Object.keys(data).length === 0) {
      ctx.addIssue({ code: 'custom', message: 'Aucune modification fournie.' });
    }

    const emojiGiven = data.avatarEmoji !== undefined;
    const colorGiven = data.avatarColor !== undefined;
    if (emojiGiven !== colorGiven || (data.avatarEmoji === null) !== (data.avatarColor === null)) {
      ctx.addIssue({
        code: 'custom',
        path: ['avatarColor'],
        message: "L'emoji et la couleur de l'avatar doivent être fournis ensemble",
      });
    }

    if ((data.householdType === undefined) !== (data.householdSize === undefined)) {
      ctx.addIssue({
        code: 'custom',
        path: ['householdSize'],
        message: 'Le type de foyer et le nombre de personnes doivent être fournis ensemble',
      });
    } else if (data.householdType && data.householdSize !== undefined) {
      const fixed = FIXED_HOUSEHOLD_SIZE[data.householdType];
      const valid =
        fixed === null
          ? data.householdSize >= FAMILY_SIZE_MIN && data.householdSize <= FAMILY_SIZE_MAX
          : data.householdSize === fixed;
      if (!valid) {
        ctx.addIssue({
          code: 'custom',
          path: ['householdSize'],
          message:
            fixed === null
              ? `Une famille compte entre ${FAMILY_SIZE_MIN} et ${FAMILY_SIZE_MAX} personnes`
              : `Un foyer ${HOUSEHOLD_TYPE_LABELS[data.householdType]} compte ${fixed} personne${fixed > 1 ? 's' : ''}`,
        });
      }
    }
  });

export const changeEmailSchema = z.object({
  email: emailSchema,
  currentPassword: currentPasswordSchema,
});

export const changePasswordSchema = z
  .object({
    currentPassword: currentPasswordSchema,
    newPassword: newPasswordSchema,
    newPasswordConfirmation: z.string(),
  })
  .refine((data) => data.newPassword === data.newPasswordConfirmation, {
    message: 'Les mots de passe ne correspondent pas',
    path: ['newPasswordConfirmation'],
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: "Le nouveau mot de passe doit être différent de l'actuel",
    path: ['newPassword'],
  });

export const deleteAccountSchema = z.object({
  currentPassword: currentPasswordSchema,
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type ChangeEmailInput = z.infer<typeof changeEmailSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type DeleteAccountInput = z.infer<typeof deleteAccountSchema>;
