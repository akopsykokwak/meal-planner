import Link from "next/link";
import { notFound } from "next/navigation";
import { MEAL_TYPE_LABELS } from "shared";
import { assetUrl } from "@/lib/api-client";
import { getRecipeServer } from "@/lib/api-server";
import { DeleteRecipeButton } from "@/components/recipes/DeleteRecipeButton";
import { TagBadge } from "@/components/recipes/TagBadge";

export default async function RecipeDetailPage(props: PageProps<"/recettes/[id]">) {
  const { id } = await props.params;
  const recipe = await getRecipeServer(id);
  if (!recipe) notFound();

  const photo = assetUrl(recipe.photoUrl);

  return (
    <div className="flex flex-col gap-6 p-4 lg:p-8">
      <Link href="/recettes" className="text-sm text-muted hover:underline">
        ← Toutes les recettes
      </Link>

      <div className="flex flex-wrap items-start gap-4">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- photo hébergée par l'API locale
          <img src={photo} alt="" className="h-24 w-24 rounded-card object-cover" />
        ) : (
          <span className="text-5xl" aria-hidden>
            {recipe.emoji}
          </span>
        )}
        <div className="min-w-[200px] flex-1">
          <h1 className="text-2xl font-semibold text-ink">{recipe.name}</h1>
          <p className="text-sm text-muted">{MEAL_TYPE_LABELS[recipe.mealType]}</p>
          {recipe.tags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {recipe.tags.map((tag) => (
                <TagBadge key={tag.id} tag={tag} />
              ))}
            </div>
          )}
        </div>
        <div className="flex gap-2">
          <Link
            href={`/recettes/${recipe.id}/modifier`}
            className="rounded-pill border border-border-subtle px-4 py-2 text-sm font-semibold text-ink hover:bg-cream"
          >
            Modifier
          </Link>
          <DeleteRecipeButton recipe={recipe} />
        </div>
      </div>

      <div className="flex flex-wrap gap-6 text-sm text-muted">
        {recipe.prepMinutes != null && <span>⏱ Préparation : {recipe.prepMinutes} min</span>}
        {recipe.cookMinutes != null && <span>🔥 Cuisson : {recipe.cookMinutes} min</span>}
        {recipe.servings != null && (
          <span>
            🍽 {recipe.servings} portion{recipe.servings > 1 ? "s" : ""}
          </span>
        )}
      </div>

      <section>
        <h2 className="text-lg font-semibold text-ink">Ingrédients</h2>
        <ul className="mt-2 flex flex-col gap-1 text-sm text-ink">
          {recipe.ingredients.map((ingredient) => (
            <li key={ingredient.id}>
              • {ingredient.quantity} {ingredient.unit} {ingredient.name}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-ink">Préparation</h2>
        <ol className="mt-2 flex flex-col gap-2 text-sm text-ink">
          {recipe.steps.map((step, index) => (
            <li key={step.id} className="flex gap-2">
              <span className="font-semibold text-muted">{index + 1}.</span>
              <span>{step.text}</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
