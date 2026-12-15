"use client";

import { useDraggable } from "@dnd-kit/core";
import { TagBadge } from "@/components/recipes/TagBadge";
import type { PlannedMeal } from "@/lib/types";

export function MealCard({ meal, onClick }: { meal: PlannedMeal; onClick: () => void }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `meal:${meal.id}`,
    data: { type: "meal" as const, meal },
  });

  return (
    <button
      ref={setNodeRef}
      type="button"
      onClick={onClick}
      {...listeners}
      {...attributes}
      aria-label={`${meal.recipe.name}${meal.multiplier > 1 ? `, ${meal.multiplier} portions` : ""}. Ouvrir les détails.`}
      className={`flex cursor-grab touch-none flex-col gap-1 rounded-card bg-card p-2 text-left text-xs shadow-card active:cursor-grabbing ${
        isDragging ? "opacity-40" : ""
      }`}
    >
      <span className="flex items-center gap-1 font-medium text-ink">
        <span aria-hidden>{meal.recipe.emoji}</span>
        <span className="min-w-0 flex-1 truncate">{meal.recipe.name}</span>
        {meal.multiplier > 1 && (
          <span className="shrink-0 text-[10px] font-semibold text-muted">×{meal.multiplier}</span>
        )}
      </span>
      {meal.recipe.tags[0] && <TagBadge tag={meal.recipe.tags[0]} />}
    </button>
  );
}
