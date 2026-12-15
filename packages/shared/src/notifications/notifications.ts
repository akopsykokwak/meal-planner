import { z } from 'zod';
import { addDays, addWeeks, getWeekDates, getWeekStart, MONTH_LABELS_FR, parseDate } from '../date/week.js';
import { MEAL_TYPES, MEAL_TYPE_LABELS, type MealType } from '../schemas/meal-type.js';
import { dateStringSchema } from '../schemas/planning.js';

export const NOTIFICATION_TYPES = ['TODAY_MEALS', 'EMPTY_SLOTS', 'PLAN_NEXT_WEEK'] as const;
export const notificationTypeSchema = z.enum(NOTIFICATION_TYPES);
export type NotificationType = z.infer<typeof notificationTypeSchema>;

export const NOTIFICATION_TYPE_LABELS: Record<NotificationType, string> = {
  TODAY_MEALS: 'Repas du jour',
  EMPTY_SLOTS: 'Repas restant à planifier cette semaine',
  PLAN_NEXT_WEEK: 'Rappel pour préparer la semaine suivante',
};

export const disabledNotificationsSchema = z
  .array(notificationTypeSchema)
  .refine((types) => new Set(types).size === types.length, {
    message: 'Type de notification en double',
  });

export const notificationsQuerySchema = z.object({ today: dateStringSchema });

export const NOTIFICATION_KEY_MAX_LENGTH = 100;

export const markNotificationsReadSchema = z.object({
  keys: z
    .array(z.string().min(1).max(NOTIFICATION_KEY_MAX_LENGTH))
    .min(1, 'Aucune notification fournie')
    .max(NOTIFICATION_TYPES.length * 4),
});

export type MarkNotificationsReadInput = z.infer<typeof markNotificationsReadSchema>;

/**
 * Rappel « semaine suivante » à partir du 4e jour de la semaine (jeudi pour une semaine au
 * lundi), tant que la semaine suivante est remplie à moins de la moitié.
 */
export const PLAN_NEXT_WEEK_FROM_DAY_INDEX = 3;
export const PLAN_NEXT_WEEK_FILLED_THRESHOLD = 0.5;

export type NotificationMeal = {
  date: string;
  mealType: MealType;
  recipeName: string;
};

export type AppNotification = {
  /**
   * Identifiant stable qui sert à mémoriser l'état lu. Il inclut le jour (ou la semaine visée)
   * pour qu'un rappel toujours valable réapparaisse le lendemain (ou la semaine suivante).
   */
  key: string;
  type: NotificationType;
  title: string;
  message: string;
  href: string;
};

export type ComputeNotificationsInput = {
  today: string;
  weekStartsOn: 'MONDAY' | 'SUNDAY';
  visibleMealTypes: readonly MealType[];
  disabledTypes: readonly NotificationType[];
  /** Repas de la semaine en cours et de la suivante (les autres sont ignorés). */
  meals: NotificationMeal[];
};

function formatDayMonthFr(dateStr: string): string {
  const date = parseDate(dateStr);
  const day = date.getDate();
  return `${day === 1 ? '1er' : day} ${MONTH_LABELS_FR[date.getMonth()]}`;
}

function planningHref(weekStart: string): string {
  return `/?semaine=${weekStart}`;
}

function filledSlots(meals: NotificationMeal[], dates: string[]): Set<string> {
  const inDates = new Set(dates);
  return new Set(meals.filter((meal) => inDates.has(meal.date)).map((meal) => `${meal.date}:${meal.mealType}`));
}

function todayMealsNotification(today: string, weekStart: string, meals: NotificationMeal[]): AppNotification | null {
  const todays = meals.filter((meal) => meal.date === today);
  if (todays.length === 0) return null;

  const parts = MEAL_TYPES.flatMap((mealType) => {
    const names = todays.filter((meal) => meal.mealType === mealType).map((meal) => meal.recipeName);
    return names.length > 0 ? [`${MEAL_TYPE_LABELS[mealType]} : ${names.join(', ')}`] : [];
  });

  return {
    key: `TODAY_MEALS:${today}`,
    type: 'TODAY_MEALS',
    title: 'Au menu aujourd’hui',
    message: parts.join(' · '),
    href: planningHref(weekStart),
  };
}

function emptySlotsNotification(
  today: string,
  weekStart: string,
  visibleMealTypes: readonly MealType[],
  meals: NotificationMeal[],
): AppNotification | null {
  const remainingDates = getWeekDates(weekStart).filter((date) => date >= today);
  const filled = filledSlots(meals, remainingDates).size;
  const empty = remainingDates.length * visibleMealTypes.length - filled;
  if (empty <= 0) return null;

  return {
    key: `EMPTY_SLOTS:${today}`,
    type: 'EMPTY_SLOTS',
    title: 'Repas à planifier',
    message:
      empty === 1
        ? 'Il reste 1 repas à planifier d’ici la fin de la semaine.'
        : `Il reste ${empty} repas à planifier d’ici la fin de la semaine.`,
    href: planningHref(weekStart),
  };
}

function planNextWeekNotification(
  today: string,
  weekStart: string,
  visibleMealTypes: readonly MealType[],
  meals: NotificationMeal[],
): AppNotification | null {
  const dayIndex = getWeekDates(weekStart).indexOf(today);
  if (dayIndex < PLAN_NEXT_WEEK_FROM_DAY_INDEX) return null;

  const nextWeekStart = addWeeks(weekStart, 1);
  const total = 7 * visibleMealTypes.length;
  const filled = filledSlots(meals, getWeekDates(nextWeekStart)).size;
  if (total === 0 || filled / total >= PLAN_NEXT_WEEK_FILLED_THRESHOLD) return null;

  const weekLabel = `la semaine du ${formatDayMonthFr(nextWeekStart)}`;
  return {
    key: `PLAN_NEXT_WEEK:${nextWeekStart}`,
    type: 'PLAN_NEXT_WEEK',
    title: 'Préparez la semaine prochaine',
    message:
      filled === 0
        ? `Rien n’est encore planifié pour ${weekLabel}.`
        : `Seuls ${filled} repas sur ${total} sont planifiés pour ${weekLabel}.`,
    href: planningHref(nextWeekStart),
  };
}

/**
 * Notifications calculées à la volée à partir du planning, dans l'ordre d'affichage :
 * repas du jour, cases vides de la semaine en cours, rappel pour la semaine suivante.
 * `today` vient du navigateur (jour civil de l'utilisateur, pas celui du serveur).
 */
export function computeNotifications(input: ComputeNotificationsInput): AppNotification[] {
  const { today, weekStartsOn, visibleMealTypes, disabledTypes } = input;
  const weekStart = getWeekStart(parseDate(today), weekStartsOn);
  const meals = input.meals.filter((meal) => visibleMealTypes.includes(meal.mealType));

  const candidates: Record<NotificationType, () => AppNotification | null> = {
    TODAY_MEALS: () => todayMealsNotification(today, weekStart, meals),
    EMPTY_SLOTS: () => emptySlotsNotification(today, weekStart, visibleMealTypes, meals),
    PLAN_NEXT_WEEK: () => planNextWeekNotification(today, weekStart, visibleMealTypes, meals),
  };

  return NOTIFICATION_TYPES.filter((type) => !disabledTypes.includes(type))
    .map((type) => candidates[type]())
    .filter((notification): notification is AppNotification => notification !== null);
}

/** Dates (semaine en cours + suivante) dont les repas alimentent `computeNotifications`. */
export function notificationDateRange(today: string, weekStartsOn: 'MONDAY' | 'SUNDAY'): string[] {
  const weekStart = getWeekStart(parseDate(today), weekStartsOn);
  return Array.from({ length: 14 }, (_, i) => addDays(weekStart, i));
}
