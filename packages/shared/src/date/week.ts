export const WEEKDAY_LABELS_FR = ['LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM', 'DIM'] as const;

export const MONTH_LABELS_FR = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre',
] as const;

/** Formate une date locale en "YYYY-MM-DD", sans passer par l'UTC (évite les décalages de fuseau). */
export function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Parse une chaîne "YYYY-MM-DD" en Date locale à minuit (pas de passage par l'UTC). */
export function parseDate(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/** Vérifie qu'une chaîne est bien au format "YYYY-MM-DD" et correspond à une date calendaire réelle. */
export function isValidDateString(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  return formatDate(parseDate(dateStr)) === dateStr;
}

/**
 * Premier jour (lundi par défaut, ou dimanche) de la semaine contenant `date` (par défaut
 * aujourd'hui), au format "YYYY-MM-DD".
 */
export function getWeekStart(
  date: Date = new Date(),
  weekStartsOn: 'MONDAY' | 'SUNDAY' = 'MONDAY',
): string {
  const day = date.getDay(); // 0 (dimanche) .. 6 (samedi)
  const firstDay = weekStartsOn === 'SUNDAY' ? 0 : 1;
  const diff = -((day - firstDay + 7) % 7);
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate() + diff);
  return formatDate(start);
}

/** Libellé court du jour ("LUN", …, "DIM") déduit de la date, quel que soit le début de semaine. */
export function weekdayLabelFr(dateStr: string): (typeof WEEKDAY_LABELS_FR)[number] {
  const day = parseDate(dateStr).getDay();
  return WEEKDAY_LABELS_FR[(day + 6) % 7]!;
}

export function addDays(dateStr: string, days: number): string {
  const date = parseDate(dateStr);
  date.setDate(date.getDate() + days);
  return formatDate(date);
}

export function addWeeks(weekStart: string, weeks: number): string {
  return addDays(weekStart, weeks * 7);
}

/** Les 7 dates consécutives de la semaine commençant à `weekStart` (lundi ou dimanche). */
export function getWeekDates(weekStart: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
}

/** Plage de dates en français, ex. "4 – 10 mai 2026" ou "28 avril – 4 mai 2026". */
export function formatWeekRangeFr(weekStart: string): string {
  const start = parseDate(weekStart);
  const end = parseDate(addDays(weekStart, 6));

  const startDay = start.getDate();
  const endDay = end.getDate();
  const startMonth = MONTH_LABELS_FR[start.getMonth()];
  const endMonth = MONTH_LABELS_FR[end.getMonth()];
  const startYear = start.getFullYear();
  const endYear = end.getFullYear();

  if (startYear !== endYear) {
    return `${startDay} ${startMonth} ${startYear} – ${endDay} ${endMonth} ${endYear}`;
  }
  if (startMonth !== endMonth) {
    return `${startDay} ${startMonth} – ${endDay} ${endMonth} ${startYear}`;
  }
  return `${startDay} – ${endDay} ${startMonth} ${startYear}`;
}

export function today(): string {
  return formatDate(new Date());
}
