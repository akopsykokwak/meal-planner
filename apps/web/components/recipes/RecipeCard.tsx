import Link from "next/link";
import { MEAL_TYPE_LABELS } from "shared";
import { assetUrl } from "@/lib/api-client";
import type { Recipe } from "@/lib/types";
import { TagBadge } from "./TagBadge";

export function RecipeCard({ recipe }: { recipe: Recipe }) {
  const photo = assetUrl(recipe.photoUrl);

  return (
    <Link
      href={`/recettes/${recipe.id}`}
      className="flex flex-col gap-3 rounded-card bg-card p-4 shadow-card transition-transform hover:-translate-y-0.5"
    >
      <div className="flex items-center gap-3">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- photos viennent d'une API locale, pas besoin du pipeline d'optimisation next/image
          <img src={photo} alt="" className="h-12 w-12 rounded-card object-cover" />
        ) : (
          <span className="text-3xl" aria-hidden>
            {recipe.emoji}
          </span>
        )}
        <div className="min-w-0">
          <p className="truncate font-semibold text-ink">{recipe.name}</p>
          <p className="text-xs text-muted">{MEAL_TYPE_LABELS[recipe.mealType]}</p>
        </div>
      </div>
      {recipe.tags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {recipe.tags.map((tag) => (
            <TagBadge key={tag.id} tag={tag} />
          ))}
        </div>
      )}
    </Link>
  );
}
