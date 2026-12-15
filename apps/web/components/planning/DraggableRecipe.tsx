"use client";

import { useDraggable } from "@dnd-kit/core";
import { TagBadge } from "@/components/recipes/TagBadge";
import type { Recipe } from "@/lib/types";

export function DraggableRecipe({ recipe }: { recipe: Recipe }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `recipe:${recipe.id}`,
    data: { type: "recipe" as const, recipe },
  });

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      aria-label={`${recipe.name}. Glisser vers une case du planning ou appuyer sur Espace pour la saisir.`}
      className={`flex cursor-grab touch-none items-center gap-2 rounded-card bg-card p-2 text-sm shadow-card active:cursor-grabbing ${
        isDragging ? "opacity-40" : ""
      }`}
    >
      <span aria-hidden>{recipe.emoji}</span>
      <span className="min-w-0 flex-1 truncate">{recipe.name}</span>
      {recipe.tags[0] && <TagBadge tag={recipe.tags[0]} />}
    </div>
  );
}
