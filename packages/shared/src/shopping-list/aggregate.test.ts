import { describe, expect, it } from 'vitest';
import { aggregateShoppingList } from './aggregate';

describe('aggregateShoppingList', () => {
  it('returns an empty list for no ingredients', () => {
    expect(aggregateShoppingList([])).toEqual([]);
  });

  it('sums quantities for the same ingredient and unit', () => {
    const result = aggregateShoppingList([
      { name: 'Tomates', quantity: 2, unit: 'pièce', multiplier: 1 },
      { name: 'Tomates', quantity: 3, unit: 'pièce', multiplier: 1 },
    ]);
    expect(result).toEqual([
      { ingredientName: 'tomates', unit: 'pièce', displayName: 'Tomates', quantity: 5 },
    ]);
  });

  it('merges ingredients differing only by case or surrounding spaces', () => {
    const result = aggregateShoppingList([
      { name: ' Tomates ', quantity: 2, unit: 'Pièce', multiplier: 1 },
      { name: 'tomates', quantity: 1, unit: ' pièce', multiplier: 1 },
    ]);
    expect(result).toEqual([
      { ingredientName: 'tomates', unit: 'pièce', displayName: 'Tomates', quantity: 3 },
    ]);
  });

  it('keeps different units separate (no automatic conversion)', () => {
    const result = aggregateShoppingList([
      { name: 'Farine', quantity: 200, unit: 'g', multiplier: 1 },
      { name: 'Farine', quantity: 0.2, unit: 'kg', multiplier: 1 },
    ]);
    expect(result).toHaveLength(2);
    expect(result.map((item) => item.unit).sort()).toEqual(['g', 'kg']);
  });

  it('applies the planned meal multiplier before summing', () => {
    const result = aggregateShoppingList([
      { name: 'Œufs', quantity: 2, unit: 'pièce', multiplier: 2 },
      { name: 'Œufs', quantity: 1, unit: 'pièce', multiplier: 3 },
    ]);
    expect(result).toEqual([
      { ingredientName: 'œufs', unit: 'pièce', displayName: 'Œufs', quantity: 7 },
    ]);
  });

  it('rounds quantities to two decimal places', () => {
    const result = aggregateShoppingList([
      { name: 'Lait', quantity: 0.1, unit: 'l', multiplier: 1 },
      { name: 'Lait', quantity: 0.2, unit: 'l', multiplier: 1 },
    ]);
    expect(result[0].quantity).toBe(0.3);
  });

  it('sorts results alphabetically, respecting French accents', () => {
    const result = aggregateShoppingList([
      { name: 'Épinards', quantity: 1, unit: 'botte', multiplier: 1 },
      { name: 'Ail', quantity: 1, unit: 'gousse', multiplier: 1 },
      { name: 'Beurre', quantity: 1, unit: 'g', multiplier: 1 },
    ]);
    expect(result.map((item) => item.displayName)).toEqual(['Ail', 'Beurre', 'Épinards']);
  });

  it('ignores entries with a blank name or unit', () => {
    const result = aggregateShoppingList([
      { name: '  ', quantity: 1, unit: 'g', multiplier: 1 },
      { name: 'Sel', quantity: 1, unit: '  ', multiplier: 1 },
      { name: 'Sel', quantity: 2, unit: 'pincée', multiplier: 1 },
    ]);
    expect(result).toEqual([
      { ingredientName: 'sel', unit: 'pincée', displayName: 'Sel', quantity: 2 },
    ]);
  });
});
