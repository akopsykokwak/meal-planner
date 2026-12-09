"use client";

import { MEAL_TYPES, MEAL_TYPE_LABELS } from "shared";
import { useTags } from "@/hooks/useTags";

type RecipeFiltersProps = {
  search: string;
  onSearchChange: (value: string) => void;
  tag: string;
  onTagChange: (value: string) => void;
  mealType: string;
  onMealTypeChange: (value: string) => void;
  /** "inline" : tout sur une ligne dès `sm` (page Recettes). "stacked" : recherche pleine
   * largeur au-dessus des deux filtres, pour un conteneur étroit (tiroir du planning). */
  layout?: "inline" | "stacked";
};

export function RecipeFilters({
  search,
  onSearchChange,
  tag,
  onTagChange,
  mealType,
  onMealTypeChange,
  layout = "inline",
}: RecipeFiltersProps) {
  const { data: tags } = useTags();
  const stacked = layout === "stacked";

  return (
    <div
      className={
        stacked ? "grid grid-cols-2 gap-2" : "flex flex-col gap-3 sm:flex-row sm:items-center"
      }
    >
      <input
        type="search"
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder="Rechercher une recette…"
        aria-label="Rechercher une recette"
        className={`w-full rounded-card border border-border-subtle bg-card px-3 py-2 text-sm ${
          stacked ? "col-span-2" : "sm:max-w-xs"
        }`}
      />
      <select
        value={tag}
        onChange={(event) => onTagChange(event.target.value)}
        aria-label="Filtrer par tag"
        className="min-w-0 rounded-card border border-border-subtle bg-card px-3 py-2 text-sm"
      >
        <option value="">Tous les tags</option>
        {tags?.map((t) => (
          <option key={t.id} value={t.name}>
            {t.name}
          </option>
        ))}
      </select>
      <select
        value={mealType}
        onChange={(event) => onMealTypeChange(event.target.value)}
        aria-label="Filtrer par type de repas"
        className="min-w-0 rounded-card border border-border-subtle bg-card px-3 py-2 text-sm"
      >
        <option value="">Tous les repas</option>
        {MEAL_TYPES.map((mt) => (
          <option key={mt} value={mt}>
            {MEAL_TYPE_LABELS[mt]}
          </option>
        ))}
      </select>
    </div>
  );
}
