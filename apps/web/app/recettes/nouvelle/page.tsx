import { RecipeForm } from "@/components/recipes/RecipeForm";

export default function NouvelleRecettePage() {
  return (
    <div className="flex flex-col gap-6 p-4 lg:p-8">
      <h1 className="text-xl font-semibold text-ink">Nouvelle recette</h1>
      <RecipeForm mode="create" />
    </div>
  );
}
