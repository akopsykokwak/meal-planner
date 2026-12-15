import type {
  AppNotification,
  AvatarColorKey,
  HouseholdType,
  MealType,
  NotificationType,
  TagColorKey,
  WeekStartDay,
} from "shared";

export type Tag = {
  id: string;
  name: string;
  colorKey: TagColorKey;
};

export type RecipeIngredient = {
  id: string;
  name: string;
  quantity: number;
  unit: string;
};

export type RecipeStep = {
  id: string;
  text: string;
};

export type Recipe = {
  id: string;
  name: string;
  emoji: string;
  photoUrl: string | null;
  prepMinutes: number | null;
  cookMinutes: number | null;
  servings: number | null;
  mealType: MealType;
  ingredients: RecipeIngredient[];
  steps: RecipeStep[];
  tags: Tag[];
  plannedMealsCount: number;
  createdAt: string;
  updatedAt: string;
};

export type PlannedMealRecipe = {
  id: string;
  name: string;
  emoji: string;
  photoUrl: string | null;
  mealType: MealType;
  tags: Tag[];
};

export type PlannedMeal = {
  id: string;
  date: string;
  mealType: MealType;
  multiplier: number;
  recipe: PlannedMealRecipe;
};

export type ShoppingListItem = {
  ingredientName: string;
  unit: string;
  displayName: string;
  quantity: number;
  checked: boolean;
};

export type CurrentUser = {
  id: string;
  email: string;
  displayName: string;
  avatar: {
    url: string | null;
    emoji: string | null;
    color: AvatarColorKey | null;
  };
  householdType: HouseholdType;
  householdSize: number;
  weekStartsOn: WeekStartDay;
  hiddenMealTypes: MealType[];
  disabledNotifications: NotificationType[];
};

export type UserNotification = AppNotification & { read: boolean };
