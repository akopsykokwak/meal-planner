import { z } from 'zod';

export const PASSWORD_MIN_LENGTH = 8;
export const DISPLAY_NAME_MAX_LENGTH = 40;

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "L'email est requis")
  .email('Adresse email invalide')
  .max(254, 'Adresse email trop longue');

export const currentPasswordSchema = z
  .string()
  .min(1, 'Le mot de passe est requis')
  .max(200, 'Mot de passe trop long');

export const newPasswordSchema = z
  .string()
  .min(
    PASSWORD_MIN_LENGTH,
    `Le mot de passe doit contenir au moins ${PASSWORD_MIN_LENGTH} caractères`,
  )
  .max(200, 'Mot de passe trop long');

export const displayNameSchema = z
  .string()
  .trim()
  .min(1, 'Le pseudo est requis')
  .max(DISPLAY_NAME_MAX_LENGTH, `Le pseudo ne doit pas dépasser ${DISPLAY_NAME_MAX_LENGTH} caractères`);
