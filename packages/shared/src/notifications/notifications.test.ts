import { describe, expect, it } from 'vitest';
import type { MealType } from '../schemas/meal-type.js';
import {
  computeNotifications,
  notificationDateRange,
  type ComputeNotificationsInput,
  type NotificationMeal,
} from './notifications.js';

const ALL: MealType[] = ['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK'];
const MONDAY = '2026-12-14';
const THURSDAY = '2026-12-17';

function meal(date: string, mealType: MealType, recipeName = 'Plat'): NotificationMeal {
  return { date, mealType, recipeName };
}

function compute(overrides: Partial<ComputeNotificationsInput>) {
  return computeNotifications({
    today: MONDAY,
    weekStartsOn: 'MONDAY',
    visibleMealTypes: ALL,
    disabledTypes: [],
    meals: [],
    ...overrides,
  });
}

/** Remplit toutes les cases des dates données. */
function fullDays(dates: string[], types: MealType[] = ALL): NotificationMeal[] {
  return dates.flatMap((date) => types.map((type) => meal(date, type)));
}

const CURRENT_WEEK = notificationDateRange(MONDAY, 'MONDAY').slice(0, 7);
const NEXT_WEEK = notificationDateRange(MONDAY, 'MONDAY').slice(7);

describe('computeNotifications', () => {
  it("résume les repas du jour dans l'ordre des types de repas", () => {
    const [today] = compute({
      meals: fullDays(CURRENT_WEEK.slice(1)).concat(
        meal(MONDAY, 'DINNER', 'Soupe'),
        meal(MONDAY, 'LUNCH', 'Pâtes'),
        meal(MONDAY, 'LUNCH', 'Salade'),
      ),
      visibleMealTypes: ['LUNCH', 'DINNER'],
    });
    expect(today).toEqual({
      key: `TODAY_MEALS:${MONDAY}`,
      type: 'TODAY_MEALS',
      title: 'Au menu aujourd’hui',
      message: 'Déjeuner : Pâtes, Salade · Dîner : Soupe',
      href: `/?semaine=${MONDAY}`,
    });
  });

  it("compte les cases vides d'aujourd'hui à la fin de la semaine, une case pleine comptant une fois", () => {
    const notifications = compute({
      today: THURSDAY,
      visibleMealTypes: ['LUNCH', 'DINNER'],
      meals: [
        meal(MONDAY, 'LUNCH'),
        meal(THURSDAY, 'LUNCH'),
        meal(THURSDAY, 'LUNCH'),
        ...fullDays(NEXT_WEEK, ['LUNCH', 'DINNER']),
      ],
    });
    const empty = notifications.find((n) => n.type === 'EMPTY_SLOTS');
    // jeudi → dimanche : 4 jours × 2 types = 8 cases, 1 remplie.
    expect(empty?.message).toBe('Il reste 7 repas à planifier d’ici la fin de la semaine.');
    expect(empty?.key).toBe(`EMPTY_SLOTS:${THURSDAY}`);
  });

  it("n'annonce aucune case vide quand la fin de semaine est complète", () => {
    const notifications = compute({ meals: fullDays(CURRENT_WEEK) });
    expect(notifications.map((n) => n.type)).toEqual(['TODAY_MEALS']);
  });

  it('rappelle de préparer la semaine suivante seulement à partir du 4e jour', () => {
    const monday = compute({ meals: fullDays(CURRENT_WEEK) });
    expect(monday.some((n) => n.type === 'PLAN_NEXT_WEEK')).toBe(false);

    const thursday = compute({ today: THURSDAY, meals: fullDays(CURRENT_WEEK) });
    expect(thursday.find((n) => n.type === 'PLAN_NEXT_WEEK')).toEqual({
      key: 'PLAN_NEXT_WEEK:2026-12-21',
      type: 'PLAN_NEXT_WEEK',
      title: 'Préparez la semaine prochaine',
      message: 'Rien n’est encore planifié pour la semaine du 21 décembre.',
      href: '/?semaine=2026-12-21',
    });
  });

  it('ne rappelle plus la semaine suivante une fois remplie à moitié', () => {
    const partly = compute({
      today: THURSDAY,
      meals: [...fullDays(CURRENT_WEEK), ...fullDays(NEXT_WEEK.slice(0, 3))],
    });
    expect(partly.find((n) => n.type === 'PLAN_NEXT_WEEK')?.message).toBe(
      'Seuls 12 repas sur 28 sont planifiés pour la semaine du 21 décembre.',
    );

    const half = compute({
      today: THURSDAY,
      meals: [...fullDays(CURRENT_WEEK), ...fullDays(NEXT_WEEK.slice(0, 4))],
    });
    expect(half.some((n) => n.type === 'PLAN_NEXT_WEEK')).toBe(false);
  });

  it('suit le premier jour de semaine choisi', () => {
    // Mercredi 16 décembre, semaine au dimanche : 4e jour (dim, lun, mar, mer).
    const notifications = compute({ today: '2026-12-16', weekStartsOn: 'SUNDAY' });
    expect(notifications.find((n) => n.type === 'PLAN_NEXT_WEEK')?.href).toBe('/?semaine=2026-12-20');
    expect(notifications.find((n) => n.type === 'EMPTY_SLOTS')?.href).toBe('/?semaine=2026-12-13');
  });

  it('ignore les types de repas masqués et les notifications désactivées', () => {
    const notifications = compute({
      today: THURSDAY,
      visibleMealTypes: ['LUNCH'],
      meals: [meal(THURSDAY, 'SNACK', 'Biscuits')],
      disabledTypes: ['PLAN_NEXT_WEEK'],
    });
    expect(notifications.map((n) => n.type)).toEqual(['EMPTY_SLOTS']);
    expect(notifications[0]?.message).toBe('Il reste 4 repas à planifier d’ici la fin de la semaine.');
  });
});

describe('notificationDateRange', () => {
  it('couvre la semaine en cours et la suivante', () => {
    const range = notificationDateRange(THURSDAY, 'MONDAY');
    expect(range).toHaveLength(14);
    expect(range[0]).toBe(MONDAY);
    expect(range[13]).toBe('2026-12-27');
  });
});
