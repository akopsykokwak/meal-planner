import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { API_BASE_URL } from "./api-client";
import type { Recipe } from "./types";

export async function getRecipeServer(id: string): Promise<Recipe | null> {
  const cookieStore = await cookies();
  const res = await fetch(`${API_BASE_URL}/api/recipes/${id}`, {
    cache: "no-store",
    headers: { cookie: cookieStore.toString() },
  });
  if (res.status === 401) redirect("/connexion");
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Impossible de charger la recette.");
  return res.json();
}
