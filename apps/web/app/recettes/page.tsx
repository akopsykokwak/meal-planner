"use client";

import Link from "next/link";
import { useState } from "react";
import type { MealType } from "shared";
import { useRecipes } from "@/hooks/useRecipes";
import { RecipeCard } from "@/components/recipes/RecipeCard";
import { RecipeFilters } from "@/components/recipes/RecipeFilters";

export default function RecettesPage() {
  const [search, setSearch] = useState("");
  const [tag, setTag] = useState("");
  const [mealType, setMealType] = useState("");

  const { data: recipes, isLoading, isError } = useRecipes({
    search: search || undefined,
    tag: tag || undefined,
    mealType: (mealType || undefined) as MealType | undefined,
  });

  return (
    <div className="flex flex-col gap-4 p-4 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-xl font-semibold text-ink">📖 Recettes</h1>
        <Link
          href="/recettes/nouvelle"
          className="rounded-pill bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground shadow-card"
        >
          + Nouvelle recette
        </Link>
      </div>

      <RecipeFilters
        search={search}
        onSearchChange={setSearch}
        tag={tag}
        onTagChange={setTag}
        mealType={mealType}
        onMealTypeChange={setMealType}
      />

      {isLoading && <p className="text-sm text-muted">Chargement des recettes…</p>}
      {isError && <p className="text-sm text-tag-festif">Impossible de charger les recettes.</p>}
      {!isLoading && !isError && recipes?.length === 0 && (
        <p className="text-sm text-muted">Aucune recette ne correspond à votre recherche.</p>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {recipes?.map((recipe) => (
          <RecipeCard key={recipe.id} recipe={recipe} />
        ))}
      </div>
    </div>
  );
}
