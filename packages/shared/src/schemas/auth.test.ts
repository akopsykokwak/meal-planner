import { describe, expect, it } from 'vitest';
import { loginSchema, registerSchema } from './auth.js';

describe('loginSchema', () => {
  it('normalizes the email', () => {
    const result = loginSchema.parse({ email: '  Camille@Example.COM ', password: 'x' });
    expect(result.email).toBe('camille@example.com');
  });

  it('rejects an invalid email', () => {
    expect(loginSchema.safeParse({ email: 'pas-un-email', password: 'x' }).success).toBe(false);
  });

  it('requires a password', () => {
    expect(loginSchema.safeParse({ email: 'a@b.fr', password: '' }).success).toBe(false);
  });
});

describe('registerSchema', () => {
  const valid = {
    displayName: 'Camille',
    email: 'a@b.fr',
    password: 'motdepasse',
    passwordConfirmation: 'motdepasse',
  };

  it('accepts a valid payload', () => {
    expect(registerSchema.safeParse(valid).success).toBe(true);
  });

  it('rejects a short password', () => {
    const result = registerSchema.safeParse({ ...valid, password: 'court', passwordConfirmation: 'court' });
    expect(result.success).toBe(false);
  });

  it('requires a display name', () => {
    expect(registerSchema.safeParse({ ...valid, displayName: '  ' }).success).toBe(false);
  });

  it('rejects a mismatched confirmation', () => {
    const result = registerSchema.safeParse({ ...valid, passwordConfirmation: 'autrechose' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.path).toEqual(['passwordConfirmation']);
    }
  });
});
