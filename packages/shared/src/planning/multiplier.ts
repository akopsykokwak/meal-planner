export const MULTIPLIER_MAX = 20;

/**
 * Multiplicateur à proposer pour qu'une recette couvre tout le foyer, ex. recette pour 2 et
 * foyer de 5 → ×3. Retourne 1 si le nombre de portions de la recette est inconnu.
 */
export function suggestMultiplier(
  recipeServings: number | null | undefined,
  householdSize: number,
): number {
  if (!recipeServings || recipeServings <= 0) return 1;
  const needed = Math.ceil(householdSize / recipeServings);
  return Math.min(Math.max(needed, 1), MULTIPLIER_MAX);
}
