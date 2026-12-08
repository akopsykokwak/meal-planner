import { notFound } from "next/navigation";
import { getRecipeServer } from "@/lib/api-server";
import { RecipeForm } from "@/components/recipes/RecipeForm";

export default async function ModifierRecettePage(props: PageProps<"/recettes/[id]/modifier">) {
  const { id } = await props.params;
  const recipe = await getRecipeServer(id);
  if (!recipe) notFound();

  return (
    <div className="flex flex-col gap-6 p-4 lg:p-8">
      <h1 className="text-xl font-semibold text-ink">Modifier « {recipe.name} »</h1>
      <RecipeForm mode="edit" recipe={recipe} />
    </div>
  );
}
