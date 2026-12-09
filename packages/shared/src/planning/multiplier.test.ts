import { describe, expect, it } from 'vitest';
import { suggestMultiplier } from './multiplier.js';

describe('suggestMultiplier', () => {
  it('covers the whole household, rounding up', () => {
    expect(suggestMultiplier(2, 4)).toBe(2);
    expect(suggestMultiplier(2, 5)).toBe(3);
    expect(suggestMultiplier(4, 2)).toBe(1);
  });

  it('falls back to 1 when servings are unknown', () => {
    expect(suggestMultiplier(null, 4)).toBe(1);
    expect(suggestMultiplier(undefined, 4)).toBe(1);
    expect(suggestMultiplier(0, 4)).toBe(1);
  });

  it('never exceeds the maximum multiplier', () => {
    expect(suggestMultiplier(1, 50)).toBe(20);
  });
});
