import type { MealType } from "shared";

export const MEAL_TYPE_META: Record<MealType, { icon: string; bg: string }> = {
  BREAKFAST: { icon: "🌅", bg: "bg-meal-breakfast" },
  LUNCH: { icon: "☀️", bg: "bg-meal-lunch" },
  DINNER: { icon: "🌙", bg: "bg-meal-dinner" },
  SNACK: { icon: "🌸", bg: "bg-meal-snack" },
};
