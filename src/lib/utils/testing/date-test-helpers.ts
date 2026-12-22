import { screen } from '@testing-library/react';

import { getWeekdayLabels, resolveWeekStart } from '../date-math';

const formatter = (locale: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(locale === 'default' ? undefined : locale, options);

export function getMonthLabel(year: number, month: number) {
  return formatter('default', { month: 'long', year: 'numeric' }).format(
    new Date(year, month)
  );
}

export function getMonthTitleName(month: number) {
  return getLocalizedMonthTitleName(month, 'default');
}

export function getLocalizedMonthTitleName(month: number, locale: string) {
  return formatter(locale, { month: 'long' }).format(new Date(2025, month, 15));
}

export function getLocalizedMonthLabel(
  year: number,
  month: number,
  locale: string
) {
  return formatter(locale, { month: 'long', year: 'numeric' }).format(
    new Date(year, month)
  );
}

export function getLocaleWeekStart(locale: string) {
  return resolveWeekStart(locale, undefined);
}

export function getLocalizedWeekdays(locale: string, weekStart: number) {
  return getWeekdayLabels(locale, weekStart);
}

export function getWeekdayHeaders() {
  return screen
    .getAllByRole('columnheader')
    .map((columnheader) => columnheader.textContent);
}
