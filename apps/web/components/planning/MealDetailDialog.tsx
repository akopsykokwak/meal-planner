"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useDeletePlannedMeal, useUpdatePlannedMeal } from "@/hooks/usePlanning";
import type { PlannedMeal } from "@/lib/types";

export function MealDetailDialog({ meal, onClose }: { meal: PlannedMeal; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const updateMeal = useUpdatePlannedMeal();
  const deleteMeal = useDeletePlannedMeal();
  const [multiplier, setMultiplier] = useState(meal.multiplier);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    ref.current?.showModal();
  }, []);

  async function changeMultiplier(next: number) {
    if (next < 1 || next > 20) return;
    setError(null);
    setMultiplier(next);
    try {
      await updateMeal.mutateAsync({ id: meal.id, multiplier: next });
    } catch (err) {
      setMultiplier(meal.multiplier);
      setError(err instanceof Error ? err.message : "Impossible de mettre à jour ce repas.");
    }
  }

  async function handleRemove() {
    setError(null);
    try {
      await deleteMeal.mutateAsync(meal.id);
      // Voir AddMealModal : passer par close() restaure correctement le focus natif.
      ref.current?.close();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Impossible de retirer ce repas.");
    }
  }

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby={titleId}
      onClick={(event) => {
        if (event.target === event.currentTarget) ref.current?.close();
      }}
      className="w-full max-w-xs rounded-card bg-card p-6 shadow-card backdrop:bg-ink/40"
    >
      <div className="flex items-center gap-2">
        <span className="text-2xl" aria-hidden>
          {meal.recipe.emoji}
        </span>
        <h2 id={titleId} className="text-base font-semibold text-ink">
          {meal.recipe.name}
        </h2>
      </div>

      {error && (
        <p role="alert" className="mt-2 text-sm text-tag-festif">
          {error}
        </p>
      )}

      <div className="mt-4 flex items-center gap-3">
        <span className="text-sm font-medium text-ink">Portions</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => changeMultiplier(multiplier - 1)}
            disabled={multiplier <= 1}
            aria-label="Diminuer le nombre de portions"
            className="h-7 w-7 rounded-full border border-border-subtle text-ink disabled:opacity-30"
          >
            −
          </button>
          <span className="w-8 text-center text-sm font-semibold">×{multiplier}</span>
          <button
            type="button"
            onClick={() => changeMultiplier(multiplier + 1)}
            disabled={multiplier >= 20}
            aria-label="Augmenter le nombre de portions"
            className="h-7 w-7 rounded-full border border-border-subtle text-ink disabled:opacity-30"
          >
            +
          </button>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={handleRemove}
          className="rounded-pill border border-tag-festif px-3 py-1.5 text-sm font-medium text-tag-festif hover:bg-tag-festif/10"
        >
          Retirer du planning
        </button>
        <button
          type="button"
          onClick={() => ref.current?.close()}
          className="rounded-pill border border-border-subtle px-3 py-1.5 text-sm font-medium text-ink"
        >
          Fermer
        </button>
      </div>
    </dialog>
  );
}
