import type { CivilDateParts, HazeDateAdapter } from './adapter';

import { DAY_MS, defineDayNumberAdapter, UNIX_EPOCH_JDN } from './adapter';

const EPOCH_DAY = 1724221 - UNIX_EPOCH_JDN;

const MONTHS = 13;
const PAGUME = MONTHS - 1;

function isLeapYear(year: number): boolean {
  return year > 0 && year % 4 === 3;
}

function normalizeMonth(year: number, month: number): {
  year: number;
  month: number;
} {
  return {
    year: year + Math.floor(month / MONTHS),
    month: ((month % MONTHS) + MONTHS) % MONTHS,
  };
}

function monthLength(year: number, month: number): number {
  return month === PAGUME ? (isLeapYear(year) ? 6 : 5) : 30;
}

function toDayNumber(year: number, month: number, day: number): number {
  return (
    EPOCH_DAY +
    365 * (year - 1) +
    Math.floor(year / 4) +
    30 * month +
    day -
    1
  );
}

function fromDayNumber(dayNumber: number): CivilDateParts {
  const days = dayNumber - EPOCH_DAY;
  const yearStart = (year: number): number =>
    365 * (year - 1) + Math.floor(year / 4);
  let year = Math.floor((4 * days + 1463) / 1461);
  while (yearStart(year) > days) year -= 1;
  while (yearStart(year + 1) <= days) year += 1;
  const dayOfYear = days - yearStart(year);
  return {
    year,
    month: Math.floor(dayOfYear / 30),
    day: (dayOfYear % 30) + 1,
  };
}

const PROBE_YEAR = 2017;

const MONTH_ANCHORS: readonly number[] = Array.from(
  { length: MONTHS },
  (_, month) =>
    toDayNumber(PROBE_YEAR, month, month === PAGUME ? 3 : 15) * DAY_MS
);

export const ethiopicAdapter: HazeDateAdapter = defineDayNumberAdapter({
  identifier: 'ethiopic',
  label: 'an ethiopic',
  normalizeMonth,
  monthLength,
  toDayNumber,
  fromDayNumber,
  probeAnchors: MONTH_ANCHORS,
  monthsPerYear: MONTHS,
});
