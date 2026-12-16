import type {
  CreatePlannedMealInput,
  CreateRecipeInput,
  CreateTagInput,
  ChangeEmailInput,
  ChangePasswordInput,
  DeleteAccountInput,
  LoginInput,
  MealType,
  RegisterInput,
  UpdateProfileInput,
  UpdatePlannedMealInput,
  UpdateRecipeInput,
  UpdateShoppingListItemInput,
  UpdateTagInput,
} from "shared";
import type { CurrentUser, PlannedMeal, Recipe, ShoppingListItem, Tag, UserNotification } from "./types";

// En production, par défaut chaîne vide (URL relative) : le site relaie /api et /uploads vers
// l'API (`API_PROXY_TARGET`, `next.config.ts`), le navigateur reste sur une seule origine et le
// cookie de session appartient au site.
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ??
  (process.env.NODE_ENV === "production" ? "" : "http://localhost:4000");

export function assetUrl(path: string | null): string | null {
  if (!path) return null;
  return `${API_BASE_URL}${path}`;
}

export class ApiError extends Error {
  code: string;
  status: number;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });

  if (res.status === 204) {
    return undefined as T;
  }

  const body = await res.json().catch(() => null);

  if (!res.ok) {
    const message = body?.error?.message ?? "Une erreur est survenue.";
    const code = body?.error?.code ?? "UNKNOWN_ERROR";
    throw new ApiError(res.status, code, message);
  }

  return body as T;
}

export type RecipeFilters = {
  search?: string;
  tag?: string;
  mealType?: MealType;
};

function buildQuery(params: Record<string, string | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) search.set(key, value);
  }
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

export function listRecipes(filters: RecipeFilters = {}): Promise<Recipe[]> {
  const qs = buildQuery({ search: filters.search, tag: filters.tag, mealType: filters.mealType });
  return apiFetch<Recipe[]>(`/api/recipes${qs}`);
}

export function getRecipe(id: string): Promise<Recipe> {
  return apiFetch<Recipe>(`/api/recipes/${id}`);
}

export function createRecipe(input: CreateRecipeInput): Promise<Recipe> {
  return apiFetch<Recipe>("/api/recipes", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateRecipe(id: string, input: UpdateRecipeInput): Promise<Recipe> {
  return apiFetch<Recipe>(`/api/recipes/${id}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

export function deleteRecipe(id: string): Promise<void> {
  return apiFetch<void>(`/api/recipes/${id}`, { method: "DELETE" });
}

async function uploadFile<T>(path: string, field: string, file: Blob, filename?: string): Promise<T> {
  const formData = new FormData();
  formData.append(field, file, filename);
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    body: formData,
    credentials: "include",
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const message = body?.error?.message ?? "Échec de l'envoi de l'image.";
    const code = body?.error?.code ?? "UNKNOWN_ERROR";
    throw new ApiError(res.status, code, message);
  }
  return body as T;
}

export function uploadPhoto(file: File): Promise<{ url: string }> {
  return uploadFile("/api/uploads/photo", "photo", file);
}

export function listTags(): Promise<Tag[]> {
  return apiFetch<Tag[]>("/api/tags");
}

export function createTag(input: CreateTagInput): Promise<Tag> {
  return apiFetch<Tag>("/api/tags", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateTag(id: string, input: UpdateTagInput): Promise<Tag> {
  return apiFetch<Tag>(`/api/tags/${id}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

export function deleteTag(id: string): Promise<void> {
  return apiFetch<void>(`/api/tags/${id}`, { method: "DELETE" });
}

export function listPlanning(weekStart: string): Promise<PlannedMeal[]> {
  return apiFetch<PlannedMeal[]>(`/api/planning?weekStart=${weekStart}`);
}

export function createPlannedMeal(input: CreatePlannedMealInput): Promise<PlannedMeal> {
  return apiFetch<PlannedMeal>("/api/planning", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updatePlannedMeal(id: string, input: UpdatePlannedMealInput): Promise<PlannedMeal> {
  return apiFetch<PlannedMeal>(`/api/planning/${id}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

export function deletePlannedMeal(id: string): Promise<void> {
  return apiFetch<void>(`/api/planning/${id}`, { method: "DELETE" });
}

export function getShoppingList(weekStart: string): Promise<ShoppingListItem[]> {
  return apiFetch<ShoppingListItem[]>(`/api/shopping-list?weekStart=${weekStart}`);
}

export function updateShoppingListItem(input: UpdateShoppingListItemInput): Promise<unknown> {
  return apiFetch("/api/shopping-list/items", {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function register(input: RegisterInput): Promise<CurrentUser> {
  return apiFetch<CurrentUser>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function login(input: LoginInput): Promise<CurrentUser> {
  return apiFetch<CurrentUser>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function logout(): Promise<void> {
  return apiFetch<void>("/api/auth/logout", { method: "POST" });
}

export function getCurrentUser(): Promise<CurrentUser> {
  return apiFetch<CurrentUser>("/api/auth/me");
}

export function updateProfile(input: UpdateProfileInput): Promise<CurrentUser> {
  return apiFetch<CurrentUser>("/api/profile", {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function uploadAvatar(image: Blob): Promise<CurrentUser> {
  return uploadFile("/api/profile/avatar", "avatar", image, "avatar.webp");
}

export function deleteAvatar(): Promise<CurrentUser> {
  return apiFetch<CurrentUser>("/api/profile/avatar", { method: "DELETE" });
}

export function changeEmail(input: ChangeEmailInput): Promise<CurrentUser> {
  return apiFetch<CurrentUser>("/api/profile/email", {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

export function changePassword(input: ChangePasswordInput): Promise<void> {
  return apiFetch<void>("/api/profile/password", {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

export function deleteAccount(input: DeleteAccountInput): Promise<void> {
  return apiFetch<void>("/api/profile", {
    method: "DELETE",
    body: JSON.stringify(input),
  });
}

export function listNotifications(today: string): Promise<UserNotification[]> {
  return apiFetch<UserNotification[]>(`/api/notifications?today=${today}`);
}

export function markNotificationsRead(keys: string[]): Promise<void> {
  return apiFetch<void>("/api/notifications/read", {
    method: "POST",
    body: JSON.stringify({ keys }),
  });
}
