import type { MealType } from '../schemas/meal-type.js';
import type { TagColorKey } from '../schemas/tag.js';

export type StatsMeal = {
  date: string;
  mealType: MealType;
  recipe: { tags: { colorKey: TagColorKey }[] };
};

export type WeekStats = {
  meals: number;
  vegetarian: number;
  homemade: number;
  quick: number;
  filledSlots: number;
  totalSlots: number;
  /** Cases remplies / cases visibles, en pourcentage entier. */
  plannedPercent: number;
};

const DAYS_PER_WEEK = 7;

function hasTagColor(meal: StatsMeal, colorKey: TagColorKey): boolean {
  return meal.recipe.tags.some((tag) => tag.colorKey === colorKey);
}

/** Part entière (0–100) de `count` sur `total`, 0 si le total est nul. */
export function percentOf(count: number, total: number): number {
  return total > 0 ? Math.round((count / total) * 100) : 0;
}

/**
 * Statistiques d'une semaine de planning. Les catégories sont reconnues à la couleur du tag
 * (et non à son nom, que l'utilisateur peut changer) ; chaque recette planifiée compte pour 1.
 */
export function computeWeekStats(meals: StatsMeal[], visibleMealTypes: readonly MealType[]): WeekStats {
  const visible = meals.filter((meal) => visibleMealTypes.includes(meal.mealType));
  const filledSlots = new Set(visible.map((meal) => `${meal.date}:${meal.mealType}`)).size;
  const totalSlots = DAYS_PER_WEEK * visibleMealTypes.length;

  return {
    meals: visible.length,
    vegetarian: visible.filter((meal) => hasTagColor(meal, 'vegetarien')).length,
    homemade: visible.filter((meal) => hasTagColor(meal, 'maison')).length,
    quick: visible.filter((meal) => hasTagColor(meal, 'rapide')).length,
    filledSlots,
    totalSlots,
    plannedPercent: percentOf(filledSlots, totalSlots),
  };
}
