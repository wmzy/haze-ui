import type { CivilDateParts, HazeDateAdapter } from './adapter';

import { DAY_MS, defineDayNumberAdapter } from './adapter';

const LUNAR_MONTH_PARTS = 765433;
const MOLAD_EPOCH_PARTS = 57444;
const MOLAD_ZAKEN = 19440;
const GATARAD = 9924;
const BETUTAKPAT = 16789;
const EPOCH_DAY = -2092592;

function isLeapYear(year: number): boolean {
  return ((year * 7 + 1) % 19) < 7;
}

function monthsElapsed(year: number): number {
  return Math.floor((235 * year - 234) / 19);
}

function tishri1(year: number): number {
  const total = MOLAD_EPOCH_PARTS + LUNAR_MONTH_PARTS * monthsElapsed(year);
  const moladDay = Math.floor(total / 25920);
  const parts = total % 25920;
  const weekday = ((moladDay % 7) + 7) % 7;
  let rosh = moladDay;
  if (parts >= MOLAD_ZAKEN) rosh += 1;
  const landed = ((rosh % 7) + 7) % 7;
  if (landed === 1 || landed === 4 || landed === 6) rosh += 1;
  if (!isLeapYear(year) && weekday === 3 && parts >= GATARAD && parts < MOLAD_ZAKEN) {
    rosh += 2;
  }
  if (
    !isLeapYear(year) &&
    isLeapYear(year - 1) &&
    weekday === 2 &&
    parts >= BETUTAKPAT &&
    parts < MOLAD_ZAKEN
  ) {
    rosh += 1;
  }
  return rosh;
}

function monthsInYear(year: number): number {
  return isLeapYear(year) ? 13 : 12;
}

function monthLength(year: number, month: number): number {
  if (month === 1 || month === 2) {
    const yearLength = tishri1(year + 1) - tishri1(year);
    if (month === 1) {
      return yearLength === 355 || yearLength === 385 ? 30 : 29;
    }
    return yearLength === 353 || yearLength === 383 ? 29 : 30;
  }
  if (month === 0) return 30;
  if (month === 3) return 29;
  if (month === 4) return 30;
  if (month === 5) {
    return isLeapYear(year) ? 30 : 29;
  }
  if (isLeapYear(year)) {
    return month % 2 === 0 ? 29 : 30;
  }
  return month % 2 === 0 ? 30 : 29;
}

function normalizeMonth(year: number, month: number): CivilDateParts {
  let y = year;
  let m = month;
  while (m < 0) {
    y -= 1;
    m += monthsInYear(y);
  }
  while (m >= monthsInYear(y)) {
    m -= monthsInYear(y);
    y += 1;
  }
  return { year: y, month: m, day: 1 };
}

function toDayNumber(year: number, month: number, day: number): number {
  let offset = 0;
  for (let m = 0; m < month; m += 1) {
    offset += monthLength(year, m);
  }
  return tishri1(year) + EPOCH_DAY + offset + day - 1;
}

function fromDayNumber(dayNumber: number): CivilDateParts {
  const absolute = dayNumber - EPOCH_DAY;
  let year = Math.floor((absolute - 2) / 365.2468) + 1;
  while (tishri1(year) > absolute) year -= 1;
  while (tishri1(year + 1) <= absolute) year += 1;
  let remainder = absolute - tishri1(year);
  let month = 0;
  while (remainder >= monthLength(year, month)) {
    remainder -= monthLength(year, month);
    month += 1;
  }
  return { year, month, day: remainder + 1 };
}

const PROBE_YEAR = 5785;

const MONTH_ANCHORS: readonly number[] = Array.from(
  { length: 12 },
  (_, month) => toDayNumber(PROBE_YEAR, month, 15) * DAY_MS
);

function shiftMonths(parts: CivilDateParts, delta: number): CivilDateParts {
  const normalized = normalizeMonth(parts.year, parts.month);
  let year = normalized.year;
  let month = normalized.month;
  let remaining = delta;
  while (remaining > 0) {
    const monthsLeft = monthsInYear(year) - month;
    if (remaining < monthsLeft) {
      month += remaining;
      remaining = 0;
    } else {
      remaining -= monthsLeft;
      year += 1;
      month = 0;
    }
  }
  while (remaining < 0) {
    if (-remaining <= month) {
      month += remaining;
      remaining = 0;
    } else {
      remaining += month + 1;
      year -= 1;
      month = monthsInYear(year) - 1;
    }
  }
  return {
    year,
    month,
    day: Math.min(parts.day, monthLength(year, month)),
  };
}

export const hebrewAdapter: HazeDateAdapter = defineDayNumberAdapter({
  identifier: 'hebrew',
  label: 'a hebrew',
  normalizeMonth,
  monthLength,
  toDayNumber,
  fromDayNumber,
  probeAnchors: MONTH_ANCHORS,
  monthsInYear,
  addMonths: shiftMonths,
});
