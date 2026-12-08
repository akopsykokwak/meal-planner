import { API_BASE_URL } from "./api-client";
import type { Recipe } from "./types";

export async function getRecipeServer(id: string): Promise<Recipe | null> {
  const res = await fetch(`${API_BASE_URL}/api/recipes/${id}`, { cache: "no-store" });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Impossible de charger la recette.");
  return res.json();
}
