import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { API_BASE_URL } from "./api-client";
import { API_PROXY_TARGET } from "./api-proxy-target";
import type { Recipe } from "./types";

// Côté serveur, une URL relative est impossible : en production (`NEXT_PUBLIC_API_URL` vide,
// l'API étant relayée sous /api), on appelle directement l'API via `API_PROXY_TARGET`.
const SERVER_API_URL = API_PROXY_TARGET ?? API_BASE_URL;

export async function getRecipeServer(id: string): Promise<Recipe | null> {
  const cookieStore = await cookies();
  const res = await fetch(`${SERVER_API_URL}/api/recipes/${id}`, {
    cache: "no-store",
    headers: { cookie: cookieStore.toString() },
  });
  if (res.status === 401) redirect("/connexion");
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Impossible de charger la recette.");
  return res.json();
}
