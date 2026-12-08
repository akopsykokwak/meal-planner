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
};

export function RecipeFilters({
  search,
  onSearchChange,
  tag,
  onTagChange,
  mealType,
  onMealTypeChange,
}: RecipeFiltersProps) {
  const { data: tags } = useTags();

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <input
        type="search"
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder="Rechercher une recette…"
        aria-label="Rechercher une recette"
        className="w-full rounded-card border border-border-subtle bg-card px-3 py-2 text-sm sm:max-w-xs"
      />
      <select
        value={tag}
        onChange={(event) => onTagChange(event.target.value)}
        aria-label="Filtrer par tag"
        className="rounded-card border border-border-subtle bg-card px-3 py-2 text-sm"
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
        className="rounded-card border border-border-subtle bg-card px-3 py-2 text-sm"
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
