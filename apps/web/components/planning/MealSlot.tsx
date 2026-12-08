"use client";

import { useDroppable } from "@dnd-kit/core";
import type { MealType } from "shared";
import type { PlannedMeal } from "@/lib/types";
import { MealCard } from "./MealCard";

type MealSlotProps = {
  date: string;
  mealType: MealType;
  meals: PlannedMeal[];
  onAddClick: () => void;
  onSelectMeal: (meal: PlannedMeal) => void;
};

export function MealSlot({ date, mealType, meals, onAddClick, onSelectMeal }: MealSlotProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: `slot:${date}:${mealType}`,
    data: { date, mealType },
  });

  return (
    <div
      ref={setNodeRef}
      className={`flex min-h-[112px] flex-col gap-1 p-2 transition-colors ${isOver ? "bg-accent/20" : ""}`}
    >
      {meals.map((meal) => (
        <MealCard key={meal.id} meal={meal} onClick={() => onSelectMeal(meal)} />
      ))}
      <button
        type="button"
        onClick={onAddClick}
        className="rounded-card border border-dashed border-border-subtle px-2 py-1.5 text-left text-xs text-muted hover:border-ink hover:text-ink"
      >
        + Ajouter
      </button>
    </div>
  );
}
