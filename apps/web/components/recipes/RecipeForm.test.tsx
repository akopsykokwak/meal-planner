import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { RecipeForm } from "./RecipeForm";

const push = vi.fn();
const mutateAsync = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, back: vi.fn() }),
}));

vi.mock("@/hooks/useTags", () => ({
  useTags: () => ({ data: [] }),
  useCreateTag: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));

vi.mock("@/hooks/usePreferences", () => ({
  usePreferences: () => ({ householdSize: 4, weekStartsOn: "MONDAY", visibleMealTypes: [] }),
}));

vi.mock("@/hooks/useRecipes", () => ({
  useCreateRecipe: () => ({ mutateAsync, isPending: false }),
  useUpdateRecipe: () => ({ mutateAsync, isPending: false }),
}));

describe("RecipeForm", () => {
  it("affiche une erreur de validation et ne soumet pas si le nom est vide", async () => {
    render(<RecipeForm mode="create" />);

    await userEvent.click(screen.getByRole("button", { name: "Créer la recette" }));

    expect(await screen.findByText("Le nom est requis")).toBeInTheDocument();
    expect(mutateAsync).not.toHaveBeenCalled();
  });

  it("soumet les données saisies quand le formulaire est valide", async () => {
    mutateAsync.mockResolvedValueOnce({ id: "recipe-1" });
    render(<RecipeForm mode="create" />);

    await userEvent.type(screen.getByLabelText("Nom de la recette"), "Soupe de carottes");
    await userEvent.type(screen.getByLabelText("Emoji de la recette"), "🥕");
    await userEvent.type(screen.getByLabelText("Nom de l'ingrédient 1"), "Carotte");
    await userEvent.clear(screen.getByLabelText("Quantité de l'ingrédient 1"));
    await userEvent.type(screen.getByLabelText("Quantité de l'ingrédient 1"), "3");
    await userEvent.type(screen.getByLabelText("Unité de l'ingrédient 1"), "pièce");
    await userEvent.type(screen.getByLabelText("Étape 1"), "Éplucher et cuire les carottes.");

    await userEvent.click(screen.getByRole("button", { name: "Créer la recette" }));

    expect(await screen.findByRole("button", { name: "Créer la recette" })).toBeEnabled();
    expect(mutateAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "Soupe de carottes",
        emoji: "🥕",
        servings: 4,
        ingredients: [{ name: "Carotte", quantity: 3, unit: "pièce" }],
        steps: [{ text: "Éplucher et cuire les carottes." }],
      }),
    );
    expect(push).toHaveBeenCalledWith("/recettes/recipe-1");
  });
});
