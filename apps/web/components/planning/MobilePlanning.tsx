"use client";

import { useState } from "react";
import { getWeekDates, today, type MealType } from "shared";
import { usePlanning } from "@/hooks/usePlanning";
import type { PlannedMeal } from "@/lib/types";
import { AddMealModal } from "./AddMealModal";
import { DayPlanMobile } from "./DayPlanMobile";
import { DaySelectorMobile } from "./DaySelectorMobile";
import { MealDetailDialog } from "./MealDetailDialog";

function defaultSelectedDate(dates: string[]): string {
  const current = today();
  return dates.includes(current) ? current : dates[0];
}

export function MobilePlanning({ weekStart }: { weekStart: string }) {
  const dates = getWeekDates(weekStart);
  const { data: meals = [], isLoading, isError } = usePlanning(weekStart);
  const [selectedDate, setSelectedDate] = useState(() => defaultSelectedDate(dates));
  const [addTarget, setAddTarget] = useState<MealType | null>(null);
  const [selectedMeal, setSelectedMeal] = useState<PlannedMeal | null>(null);

  // La semaine affichée change (navigation précédente/suivante) : on resélectionne un jour
  // pertinent (aujourd'hui si la semaine courante est affichée, sinon le lundi). Ajustement
  // pendant le rendu plutôt que dans un effet (pattern recommandé par React pour dériver un
  // état à partir d'un changement de props, évite un rendu superflu).
  const [prevWeekStart, setPrevWeekStart] = useState(weekStart);
  if (weekStart !== prevWeekStart) {
    setPrevWeekStart(weekStart);
    setSelectedDate(defaultSelectedDate(dates));
  }

  const datesWithMeals = new Set(meals.map((meal) => meal.date));

  return (
    <div className="flex flex-col gap-4">
      <DaySelectorMobile
        dates={dates}
        selectedDate={selectedDate}
        datesWithMeals={datesWithMeals}
        onSelect={setSelectedDate}
      />
      {isError && (
        <p role="alert" className="rounded-card bg-tag-festif/10 px-3 py-2 text-sm text-tag-festif">
          Impossible de charger le planning de cette semaine.
        </p>
      )}
      {isLoading && <p className="text-sm text-muted">Chargement du planning…</p>}
      <DayPlanMobile
        date={selectedDate}
        meals={meals}
        onAddClick={setAddTarget}
        onSelectMeal={setSelectedMeal}
      />
      {addTarget && (
        <AddMealModal
          date={selectedDate}
          mealType={addTarget}
          onClose={() => setAddTarget(null)}
          variant="bottom-sheet"
        />
      )}
      {selectedMeal && <MealDetailDialog meal={selectedMeal} onClose={() => setSelectedMeal(null)} />}
    </div>
  );
}
