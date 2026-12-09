import type { AvatarColorKey } from "shared";

export const AVATAR_COLOR_CLASSES: Record<AvatarColorKey, string> = {
  sage: "bg-sidebar",
  sun: "bg-accent/60",
  butter: "bg-meal-breakfast",
  mint: "bg-meal-lunch",
  sky: "bg-meal-dinner",
  rose: "bg-meal-snack",
};

export const AVATAR_COLOR_LABELS: Record<AvatarColorKey, string> = {
  sage: "Sauge",
  sun: "Soleil",
  butter: "Beurre",
  mint: "Menthe",
  sky: "Ciel",
  rose: "Rose",
};
