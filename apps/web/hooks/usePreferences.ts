"use client";

import { MEAL_TYPES } from "shared";
import { useCurrentUser } from "./useAuth";

/** Préférences du profil, avec les valeurs par défaut tant que le profil n'est pas chargé. */
export function usePreferences() {
  const { data: user } = useCurrentUser();
  const hidden = user?.hiddenMealTypes ?? [];
  return {
    weekStartsOn: user?.weekStartsOn ?? "MONDAY",
    householdSize: user?.householdSize ?? 2,
    visibleMealTypes: MEAL_TYPES.filter((mealType) => !hidden.includes(mealType)),
  };
}
