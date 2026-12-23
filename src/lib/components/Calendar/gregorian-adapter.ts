import type { HazeDateAdapter, MonthNameStyle } from '../../dates/adapter';

import { addMonths, getDaysInMonth } from '../../utils/date-math';

function monthName(
  locale: string | undefined,
  month: number,
  style: MonthNameStyle
): string {
  return new Intl.DateTimeFormat(locale ?? 'default', { month: style }).format(
    new Date(2026, month, 15)
  );
}

/**
 * Internal zero-dependency Gregorian adapter used when no `adapter` prop is
 * passed to Calendar/Datepicker. Kept local so the default bundle never pulls
 * the public `dates/` adapter helpers (or any non-Gregorian calendar math).
 */
export const defaultCalendarAdapter: HazeDateAdapter = {
  identifier: 'gregory',

  fromGregorian(date) {
    return {
      year: date.getFullYear(),
      month: date.getMonth(),
      day: date.getDate(),
    };
  },

  toGregorian(parts) {
    return new Date(parts.year, parts.month, parts.day);
  },

  getDaysInMonth,

  addMonths(parts, delta) {
    const next = addMonths(parts.year, parts.month, delta);
    return {
      year: next.year,
      month: next.month,
      day: Math.min(parts.day, getDaysInMonth(next.year, next.month)),
    };
  },

  monthNames(locale, style = 'long') {
    return Array.from({ length: 12 }, (_, month) =>
      monthName(locale, month, style)
    );
  },

  monthsInYear() {
    return 12;
  },
};
