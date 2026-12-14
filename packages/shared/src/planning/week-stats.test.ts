import { describe, expect, it } from 'vitest';
import type { MealType } from '../schemas/meal-type.js';
import type { TagColorKey } from '../schemas/tag.js';
import { computeWeekStats, percentOf } from './week-stats.js';

const ALL: MealType[] = ['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK'];

function meal(date: string, mealType: MealType, ...colors: TagColorKey[]) {
  return { date, mealType, recipe: { tags: colors.map((colorKey) => ({ colorKey })) } };
}

describe('computeWeekStats', () => {
  it('returns zeros for an empty week', () => {
    expect(computeWeekStats([], ALL)).toEqual({
      meals: 0,
      vegetarian: 0,
      homemade: 0,
      quick: 0,
      filledSlots: 0,
      totalSlots: 28,
      plannedPercent: 0,
    });
  });

  it('counts each planned recipe, and categories by tag color', () => {
    const stats = computeWeekStats(
      [
        meal('2026-12-14', 'LUNCH', 'vegetarien', 'rapide'),
        meal('2026-12-14', 'DINNER', 'maison'),
        meal('2026-12-15', 'DINNER', 'maison', 'maison'),
        meal('2026-12-16', 'DINNER', 'festif'),
      ],
      ALL,
    );
    expect(stats).toMatchObject({ meals: 4, vegetarian: 1, homemade: 2, quick: 1 });
  });

  it('counts a slot holding several recipes once for the planned percentage', () => {
    const stats = computeWeekStats(
      [meal('2026-12-14', 'LUNCH'), meal('2026-12-14', 'LUNCH'), meal('2026-12-14', 'DINNER')],
      ['LUNCH', 'DINNER'],
    );
    expect(stats.meals).toBe(3);
    expect(stats.filledSlots).toBe(2);
    expect(stats.totalSlots).toBe(14);
    expect(stats.plannedPercent).toBe(14);
  });

  it('ignores hidden meal types', () => {
    const stats = computeWeekStats(
      [meal('2026-12-14', 'SNACK', 'vegetarien'), meal('2026-12-14', 'LUNCH')],
      ['BREAKFAST', 'LUNCH', 'DINNER'],
    );
    expect(stats).toMatchObject({ meals: 1, vegetarian: 0, filledSlots: 1, totalSlots: 21 });
  });
});

describe('percentOf', () => {
  it('rounds to an integer and handles an empty total', () => {
    expect(percentOf(1, 3)).toBe(33);
    expect(percentOf(2, 3)).toBe(67);
    expect(percentOf(0, 0)).toBe(0);
  });
});
