import { describe, expect, it } from 'vitest';
import { changePasswordSchema, updateProfileSchema } from './profile.js';

function issues(input: unknown) {
  const result = updateProfileSchema.safeParse(input);
  return result.success ? [] : result.error.issues.map((issue) => issue.message);
}

describe('updateProfileSchema', () => {
  it('rejects an empty update', () => {
    expect(issues({})).toContain('Aucune modification fournie.');
  });

  it('trims the display name and rejects an empty one', () => {
    expect(updateProfileSchema.parse({ displayName: '  Camille ' }).displayName).toBe('Camille');
    expect(issues({ displayName: '   ' })).toContain('Le pseudo est requis');
  });

  it('requires emoji and color together, or both null', () => {
    expect(issues({ avatarEmoji: '🦊', avatarColor: 'sage' })).toEqual([]);
    expect(issues({ avatarEmoji: null, avatarColor: null })).toEqual([]);
    expect(issues({ avatarEmoji: '🦊' })).not.toEqual([]);
    expect(issues({ avatarEmoji: '🦊', avatarColor: null })).not.toEqual([]);
  });

  it('enforces the household size for each household type', () => {
    expect(issues({ householdType: 'SOLO', householdSize: 1 })).toEqual([]);
    expect(issues({ householdType: 'DUO', householdSize: 2 })).toEqual([]);
    expect(issues({ householdType: 'FAMILY', householdSize: 5 })).toEqual([]);
    expect(issues({ householdType: 'SOLO', householdSize: 2 })).not.toEqual([]);
    expect(issues({ householdType: 'FAMILY', householdSize: 2 })).not.toEqual([]);
    expect(issues({ householdType: 'FAMILY', householdSize: 9 })).not.toEqual([]);
    expect(issues({ householdType: 'FAMILY' })).not.toEqual([]);
  });

  it('keeps at least one meal type visible', () => {
    expect(issues({ hiddenMealTypes: ['SNACK'] })).toEqual([]);
    expect(issues({ hiddenMealTypes: ['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK'] })).toContain(
      'Au moins un type de repas doit rester affiché',
    );
    expect(issues({ hiddenMealTypes: ['SNACK', 'SNACK'] })).toContain('Type de repas en double');
  });

  it('accepts disabling every notification type, without duplicates', () => {
    expect(issues({ disabledNotifications: ['TODAY_MEALS', 'EMPTY_SLOTS', 'PLAN_NEXT_WEEK'] })).toEqual([]);
    expect(issues({ disabledNotifications: ['TODAY_MEALS', 'TODAY_MEALS'] })).toContain(
      'Type de notification en double',
    );
    expect(issues({ disabledNotifications: ['UNKNOWN'] })).not.toEqual([]);
  });
});

describe('changePasswordSchema', () => {
  const valid = {
    currentPassword: 'ancien-mdp',
    newPassword: 'nouveau-mdp',
    newPasswordConfirmation: 'nouveau-mdp',
  };

  it('accepts a valid change', () => {
    expect(changePasswordSchema.safeParse(valid).success).toBe(true);
  });

  it('rejects a mismatched confirmation or an unchanged password', () => {
    expect(
      changePasswordSchema.safeParse({ ...valid, newPasswordConfirmation: 'autre-mdp' }).success,
    ).toBe(false);
    expect(
      changePasswordSchema.safeParse({
        currentPassword: 'meme-mdp-123',
        newPassword: 'meme-mdp-123',
        newPasswordConfirmation: 'meme-mdp-123',
      }).success,
    ).toBe(false);
  });
});
