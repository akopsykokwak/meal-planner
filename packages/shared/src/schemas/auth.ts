import { z } from 'zod';
import {
  currentPasswordSchema,
  displayNameSchema,
  emailSchema,
  newPasswordSchema,
} from './user-fields.js';

export { PASSWORD_MIN_LENGTH } from './user-fields.js';

export const loginSchema = z.object({
  email: emailSchema,
  password: currentPasswordSchema,
});

export const registerSchema = z
  .object({
    displayName: displayNameSchema,
    email: emailSchema,
    password: newPasswordSchema,
    passwordConfirmation: z.string(),
  })
  .refine((data) => data.password === data.passwordConfirmation, {
    message: 'Les mots de passe ne correspondent pas',
    path: ['passwordConfirmation'],
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
