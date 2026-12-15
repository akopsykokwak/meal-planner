"use client";

import {
  closestCenter,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { Fragment, useState } from "react";
import { MEAL_TYPE_LABELS, getWeekDates, suggestMultiplier, today, weekdayLabelFr, type MealType } from "shared";
import { useCreatePlannedMeal, usePlanning, useUpdatePlannedMeal } from "@/hooks/usePlanning";
import { usePreferences } from "@/hooks/usePreferences";
import { MEAL_TYPE_META } from "@/lib/meal-type-meta";
import type { PlannedMeal, Recipe } from "@/lib/types";
import { AddMealModal } from "./AddMealModal";
import { MealDetailDialog } from "./MealDetailDialog";
import { MealSlot } from "./MealSlot";
import { RecipeDrawer } from "./RecipeDrawer";
import { RecipeSidePanel } from "./RecipeSidePanel";

type ActiveDrag = { emoji: string; label: string } | null;
type DragData =
  | { type: "recipe"; recipe: Recipe }
  | { type: "meal"; meal: PlannedMeal }
  | undefined;
type DropData = { date: string; mealType: MealType } | undefined;

export function WeekGridDesktop({ weekStart }: { weekStart: string }) {
  const dates = getWeekDates(weekStart);
  const { data: meals = [], isLoading, isError } = usePlanning(weekStart);
  const createMeal = useCreatePlannedMeal();
  const moveMeal = useUpdatePlannedMeal();
  const { householdSize, visibleMealTypes } = usePreferences();

  const [addTarget, setAddTarget] = useState<{ date: string; mealType: MealType } | null>(null);
  const [selectedMeal, setSelectedMeal] = useState<PlannedMeal | null>(null);
  const [activeDrag, setActiveDrag] = useState<ActiveDrag>(null);
  const [dragError, setDragError] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor),
  );

  function mealsFor(date: string, mealType: MealType) {
    return meals.filter((meal) => meal.date === date && meal.mealType === mealType);
  }

  function handleDragStart(event: DragStartEvent) {
    const data = event.active.data.current as DragData;
    if (!data) return;
    if (data.type === "recipe") {
      setActiveDrag({ emoji: data.recipe.emoji, label: data.recipe.name });
      // Le tiroir recouvre la fin de semaine : on le referme pour pouvoir déposer partout.
      setDrawerOpen(false);
    } else setActiveDrag({ emoji: data.meal.recipe.emoji, label: data.meal.recipe.name });
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveDrag(null);
    const { active, over } = event;
    if (!over) return;

    const dropData = over.data.current as DropData;
    const dragData = active.data.current as DragData;
    if (!dropData || !dragData) return;

    const onError = (error: unknown) => {
      setDragError(error instanceof Error ? error.message : "Impossible de mettre à jour le planning.");
    };

    if (dragData.type === "recipe") {
      createMeal.mutate(
        {
          date: dropData.date,
          mealType: dropData.mealType,
          recipeId: dragData.recipe.id,
          multiplier: suggestMultiplier(dragData.recipe.servings, householdSize),
        },
        { onError },
      );
      return;
    }

    const meal = dragData.meal;
    if (meal.date === dropData.date && meal.mealType === dropData.mealType) return;
    moveMeal.mutate({ id: meal.id, date: dropData.date, mealType: dropData.mealType }, { onError });
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveDrag(null)}
      accessibility={{
        screenReaderInstructions: {
          draggable:
            "Appuyez sur Espace ou Entrée pour saisir ce repas, utilisez les flèches du clavier pour le déplacer vers une autre case du planning, Espace pour le déposer, ou Échap pour annuler.",
        },
      }}
    >
      {dragError && (
        <p role="alert" className="mb-2 rounded-card bg-tag-festif/10 px-3 py-2 text-sm text-tag-festif">
          {dragError}
        </p>
      )}
      {isError && (
        <p role="alert" className="mb-2 rounded-card bg-tag-festif/10 px-3 py-2 text-sm text-tag-festif">
          Impossible de charger le planning de cette semaine.
        </p>
      )}
      {isLoading && <p className="mb-2 text-sm text-muted">Chargement du planning…</p>}

      {/* `min-w-0` : sans lui, la grille (≥ 1120 px) élargit la page au lieu de défiler dans son
          propre conteneur `overflow-x-auto`. */}
      <div className="min-w-0">
        <div
          aria-busy={isLoading}
          className="grid gap-px overflow-x-auto rounded-card bg-border-subtle"
          style={{ gridTemplateColumns: "140px repeat(7, minmax(140px, 1fr))" }}
        >
          <div className="bg-cream" />
          {dates.map((date) => {
            const isToday = date === today();
            const day = Number(date.split("-")[2]);
            return (
              <div key={date} className="flex flex-col items-center gap-1 bg-cream py-2">
                <span className="text-xs font-semibold text-muted">{weekdayLabelFr(date)}</span>
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-sm font-semibold ${
                    isToday ? "bg-accent text-accent-foreground" : "text-ink"
                  }`}
                >
                  {day}
                </span>
              </div>
            );
          })}

          {visibleMealTypes.map((mealType) => (
            <Fragment key={mealType}>
              <div
                className={`flex items-center gap-2 px-3 text-sm font-semibold text-ink ${MEAL_TYPE_META[mealType].bg}`}
              >
                <span aria-hidden>{MEAL_TYPE_META[mealType].icon}</span>
                {MEAL_TYPE_LABELS[mealType]}
              </div>
              {dates.map((date) => (
                <div key={`${date}-${mealType}`} className={MEAL_TYPE_META[mealType].bg}>
                  <MealSlot
                    date={date}
                    mealType={mealType}
                    meals={mealsFor(date, mealType)}
                    onAddClick={() => setAddTarget({ date, mealType })}
                    onSelectMeal={setSelectedMeal}
                  />
                </div>
              ))}
            </Fragment>
          ))}
        </div>
      </div>

      {/* Dans le DndContext : les recettes du panneau doivent pouvoir être glissées vers la grille. */}
      <RecipeDrawer open={drawerOpen} onOpenChange={setDrawerOpen}>
        <RecipeSidePanel />
      </RecipeDrawer>

      <DragOverlay>
        {activeDrag ? (
          <div className="flex cursor-grabbing items-center gap-1 rounded-card bg-card px-2 py-1 text-sm shadow-card">
            <span aria-hidden>{activeDrag.emoji}</span>
            {activeDrag.label}
          </div>
        ) : null}
      </DragOverlay>

      {addTarget && (
        <AddMealModal
          date={addTarget.date}
          mealType={addTarget.mealType}
          onClose={() => setAddTarget(null)}
        />
      )}
      {selectedMeal && <MealDetailDialog meal={selectedMeal} onClose={() => setSelectedMeal(null)} />}
    </DndContext>
  );
}
