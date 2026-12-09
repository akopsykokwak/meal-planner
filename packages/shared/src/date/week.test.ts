import { describe, expect, it } from 'vitest';
import {
  addDays,
  addWeeks,
  formatDate,
  formatWeekRangeFr,
  getWeekDates,
  getWeekStart,
  weekdayLabelFr,
  isValidDateString,
  parseDate,
} from './week';

describe('formatDate / parseDate', () => {
  it('formats a local date as YYYY-MM-DD', () => {
    expect(formatDate(new Date(2026, 4, 6))).toBe('2026-05-06');
  });

  it('round-trips through parseDate', () => {
    expect(formatDate(parseDate('2026-11-02'))).toBe('2026-11-02');
  });
});

describe('isValidDateString', () => {
  it('accepts a real calendar date', () => {
    expect(isValidDateString('2026-05-06')).toBe(true);
  });

  it('rejects a malformed string', () => {
    expect(isValidDateString('2026-5-6')).toBe(false);
    expect(isValidDateString('not-a-date')).toBe(false);
  });

  it('rejects a non-existent calendar date', () => {
    expect(isValidDateString('2026-02-30')).toBe(false);
  });
});

describe('getWeekStart', () => {
  it('maps a Monday to itself', () => {
    expect(getWeekStart(new Date(2026, 10, 2))).toBe('2026-11-02'); // lundi
  });

  it('maps a mid-week date to the preceding Monday', () => {
    expect(getWeekStart(new Date(2026, 10, 5))).toBe('2026-11-02'); // jeudi
  });

  it('maps a Sunday to the preceding Monday (not the next one)', () => {
    expect(getWeekStart(new Date(2026, 10, 8))).toBe('2026-11-02'); // dimanche
  });
  it('starts the week on Sunday when requested', () => {
    expect(getWeekStart(new Date(2026, 10, 8), 'SUNDAY')).toBe('2026-11-08'); // dimanche
    expect(getWeekStart(new Date(2026, 10, 5), 'SUNDAY')).toBe('2026-11-01'); // jeudi
    expect(getWeekStart(new Date(2026, 10, 7), 'SUNDAY')).toBe('2026-11-01'); // samedi
  });
});

describe('weekdayLabelFr', () => {
  it('derives the label from the date, not from its position in the week', () => {
    expect(weekdayLabelFr('2026-11-02')).toBe('LUN');
    expect(weekdayLabelFr('2026-11-08')).toBe('DIM');
    expect(getWeekDates('2026-11-01').map(weekdayLabelFr)).toEqual([
      'DIM', 'LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM',
    ]);
  });
});

describe('addDays / addWeeks', () => {
  it('adds days across a month boundary', () => {
    expect(addDays('2026-04-29', 3)).toBe('2026-05-02');
  });

  it('adds whole weeks', () => {
    expect(addWeeks('2026-11-02', 1)).toBe('2026-11-09');
    expect(addWeeks('2026-11-02', -1)).toBe('2026-10-26');
  });
});

describe('getWeekDates', () => {
  it('returns the 7 dates Monday through Sunday, in order', () => {
    expect(getWeekDates('2026-11-02')).toEqual([
      '2026-11-02',
      '2026-11-03',
      '2026-11-04',
      '2026-11-05',
      '2026-11-06',
      '2026-11-07',
      '2026-11-08',
    ]);
  });
});

describe('formatWeekRangeFr', () => {
  it('formats a week within a single month', () => {
    expect(formatWeekRangeFr('2026-05-04')).toBe('4 – 10 mai 2026');
  });

  it('formats a week spanning two months', () => {
    expect(formatWeekRangeFr('2026-04-27')).toBe('27 avril – 3 mai 2026');
  });

  it('formats a week spanning two years', () => {
    expect(formatWeekRangeFr('2025-12-29')).toBe('29 décembre 2025 – 4 janvier 2026');
  });
});
