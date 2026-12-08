import { z } from 'zod';

export const PASSWORD_MIN_LENGTH = 8;

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "L'email est requis")
  .email('Adresse email invalide')
  .max(254, 'Adresse email trop longue');

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Le mot de passe est requis').max(200, 'Mot de passe trop long'),
});

export const registerSchema = z
  .object({
    email: emailSchema,
    password: z
      .string()
      .min(PASSWORD_MIN_LENGTH, `Le mot de passe doit contenir au moins ${PASSWORD_MIN_LENGTH} caractères`)
      .max(200, 'Mot de passe trop long'),
    passwordConfirmation: z.string(),
  })
  .refine((data) => data.password === data.passwordConfirmation, {
    message: 'Les mots de passe ne correspondent pas',
    path: ['passwordConfirmation'],
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
