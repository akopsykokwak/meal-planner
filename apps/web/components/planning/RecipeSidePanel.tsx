"use client";

import { useState } from "react";
import type { MealType } from "shared";
import { useRecipes } from "@/hooks/useRecipes";
import { RecipeFilters } from "@/components/recipes/RecipeFilters";
import { DraggableRecipe } from "./DraggableRecipe";

export function RecipeSidePanel() {
  const [search, setSearch] = useState("");
  const [tag, setTag] = useState("");
  const [mealType, setMealType] = useState("");

  const { data: recipes, isLoading, isError } = useRecipes({
    search: search || undefined,
    tag: tag || undefined,
    mealType: (mealType || undefined) as MealType | undefined,
  });

  return (
    <aside className="flex min-h-0 flex-1 flex-col gap-3">
      <h2 className="text-sm font-semibold text-ink">Mes recettes</h2>
      <RecipeFilters
        search={search}
        onSearchChange={setSearch}
        tag={tag}
        onTagChange={setTag}
        mealType={mealType}
        onMealTypeChange={setMealType}
        layout="stacked"
      />
      {isLoading && <p className="text-xs text-muted">Chargement…</p>}
      {isError && <p className="text-xs text-tag-festif">Impossible de charger les recettes.</p>}
      <div className="-mx-1 flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-1 pb-1">
        {recipes?.length === 0 && <p className="text-xs text-muted">Aucune recette trouvée.</p>}
        {recipes?.map((recipe) => (
          <DraggableRecipe key={recipe.id} recipe={recipe} />
        ))}
      </div>
    </aside>
  );
}
