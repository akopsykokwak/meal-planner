"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useDeleteRecipe } from "@/hooks/useRecipes";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import type { Recipe } from "@/lib/types";

export function DeleteRecipeButton({ recipe }: { recipe: Recipe }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const deleteRecipe = useDeleteRecipe();

  async function handleConfirm() {
    setError(null);
    try {
      await deleteRecipe.mutateAsync(recipe.id);
      router.push("/recettes");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Suppression impossible.");
    }
  }

  const description =
    recipe.plannedMealsCount > 0
      ? `Cette recette est utilisée dans ${recipe.plannedMealsCount} repas planifié${
          recipe.plannedMealsCount > 1 ? "s" : ""
        }, ils seront aussi retirés du planning. Cette action est irréversible.`
      : "Cette action est irréversible.";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-pill border border-tag-festif px-4 py-2 text-sm font-semibold text-tag-festif hover:bg-tag-festif/10"
      >
        Supprimer
      </button>
      {error && <p className="mt-2 text-sm text-tag-festif">{error}</p>}
      <ConfirmDialog
        open={open}
        title={`Supprimer « ${recipe.name} » ?`}
        description={description}
        confirmLabel="Supprimer"
        onConfirm={handleConfirm}
        onClose={() => setOpen(false)}
        isLoading={deleteRecipe.isPending}
      />
    </>
  );
}
