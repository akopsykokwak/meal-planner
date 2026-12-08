"use client";

import { useEffect, useId, useRef, useState } from "react";
import { MEAL_TYPE_LABELS, suggestMultiplier, type MealType } from "shared";
import { usePreferences } from "@/hooks/usePreferences";
import { useRecipes } from "@/hooks/useRecipes";
import { useCreatePlannedMeal } from "@/hooks/usePlanning";
import { TagBadge } from "@/components/recipes/TagBadge";

type AddMealModalProps = {
  date: string;
  mealType: MealType;
  onClose: () => void;
  /** "modal" (bureau, centrée) ou "bottom-sheet" (mobile, ancrée en bas de l'écran). */
  variant?: "modal" | "bottom-sheet";
};

export function AddMealModal({ date, mealType, onClose, variant = "modal" }: AddMealModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [search, setSearch] = useState("");
  const { data: recipes, isLoading, isError } = useRecipes({ search: search || undefined });
  const createMeal = useCreatePlannedMeal();
  const { householdSize } = usePreferences();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    ref.current?.showModal();
  }, []);

  async function handlePick(recipeId: string, servings: number | null) {
    setError(null);
    try {
      await createMeal.mutateAsync({
        date,
        mealType,
        recipeId,
        multiplier: suggestMultiplier(servings, householdSize),
      });
      // Passe par close() plutôt que d'appeler onClose() directement : déclenche
      // l'évènement natif 'close' du <dialog>, qui restaure correctement le focus sur
      // l'élément qui avait ouvert la modale (comportement natif perdu si on démonte le
      // composant sans jamais appeler close()).
      ref.current?.close();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Impossible d'ajouter ce repas.");
    }
  }

  const dialogClassName =
    variant === "bottom-sheet"
      ? "fixed inset-x-0 bottom-0 top-auto m-0 w-full max-w-none rounded-t-card rounded-b-none bg-card p-6 shadow-card backdrop:bg-ink/40"
      : "w-full max-w-md rounded-card bg-card p-6 shadow-card backdrop:bg-ink/40";

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby={titleId}
      onClick={(event) => {
        if (event.target === event.currentTarget) ref.current?.close();
      }}
      className={dialogClassName}
    >
      <h2 id={titleId} className="text-lg font-semibold text-ink">
        Ajouter un repas
      </h2>
      <p className="mt-1 text-sm text-muted">
        {MEAL_TYPE_LABELS[mealType]} · {date}
      </p>
      <input
        type="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Rechercher une recette…"
        aria-label="Rechercher une recette"
        autoFocus
        className="mt-4 w-full rounded-card border border-border-subtle px-3 py-2 text-sm"
      />
      {error && (
        <p role="alert" className="mt-2 text-sm text-tag-festif">
          {error}
        </p>
      )}
      <div className="mt-3 flex max-h-72 flex-col gap-1 overflow-y-auto">
        {isLoading && <p className="text-sm text-muted">Chargement…</p>}
        {isError && <p className="text-sm text-tag-festif">Impossible de charger les recettes.</p>}
        {!isLoading && !isError && recipes?.length === 0 && (
          <p className="text-sm text-muted">Aucune recette trouvée.</p>
        )}
        {recipes?.map((recipe) => (
          <button
            key={recipe.id}
            type="button"
            onClick={() => handlePick(recipe.id, recipe.servings)}
            disabled={createMeal.isPending}
            className="flex items-center gap-2 rounded-card px-2 py-2 text-left text-sm hover:bg-cream disabled:opacity-50"
          >
            <span aria-hidden>{recipe.emoji}</span>
            <span className="min-w-0 flex-1 truncate">{recipe.name}</span>
            {recipe.tags[0] && <TagBadge tag={recipe.tags[0]} />}
          </button>
        ))}
      </div>
      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={() => ref.current?.close()}
          className="rounded-pill border border-border-subtle px-4 py-2 text-sm font-medium text-ink"
        >
          Fermer
        </button>
      </div>
    </dialog>
  );
}
