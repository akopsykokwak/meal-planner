"use client";

import { MEAL_TYPE_LABELS, type MealType } from "shared";
import { usePreferences } from "@/hooks/usePreferences";
import { TagBadge } from "@/components/recipes/TagBadge";
import { MEAL_TYPE_META } from "@/lib/meal-type-meta";
import type { PlannedMeal } from "@/lib/types";

type DayPlanMobileProps = {
  date: string;
  meals: PlannedMeal[];
  onAddClick: (mealType: MealType) => void;
  onSelectMeal: (meal: PlannedMeal) => void;
};

export function DayPlanMobile({ date, meals, onAddClick, onSelectMeal }: DayPlanMobileProps) {
  const { visibleMealTypes } = usePreferences();
  return (
    <div className="flex flex-col gap-3">
      {visibleMealTypes.map((mealType) => {
        const mealsForType = meals.filter((meal) => meal.date === date && meal.mealType === mealType);
        return (
          <section key={mealType} className={`rounded-card p-3 ${MEAL_TYPE_META[mealType].bg}`}>
            <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-ink">
              <span aria-hidden>{MEAL_TYPE_META[mealType].icon}</span>
              {MEAL_TYPE_LABELS[mealType]}
            </h3>
            <div className="mt-2 flex flex-col gap-2">
              {mealsForType.map((meal) => (
                <button
                  key={meal.id}
                  type="button"
                  onClick={() => onSelectMeal(meal)}
                  className="flex items-center gap-2 rounded-card bg-card p-3 text-left shadow-card"
                >
                  <span className="text-xl" aria-hidden>
                    {meal.recipe.emoji}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-ink">
                      {meal.recipe.name}
                      {meal.multiplier > 1 && (
                        <span className="ml-1 text-xs text-muted">×{meal.multiplier}</span>
                      )}
                    </span>
                    {meal.recipe.tags[0] && <TagBadge tag={meal.recipe.tags[0]} />}
                  </span>
                  <span aria-hidden className="text-muted">
                    ›
                  </span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => onAddClick(mealType)}
                className="rounded-card border border-dashed border-border-subtle bg-card/60 px-3 py-2.5 text-left text-sm text-muted hover:border-ink hover:text-ink"
              >
                + Ajouter un repas
              </button>
            </div>
          </section>
        );
      })}
    </div>
  );
}
