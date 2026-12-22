import type { CivilDateParts, HazeDateAdapter } from './adapter';

import { addMonths as shiftMonth } from '../utils/date-math';

import {
  DAY_MS,
  defineDayNumberAdapter,
  foldFormatParts,
  normalizeParts,
} from './adapter';

const SYNODIC_MONTH = 29.530588853;

const partsFormatter = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
  timeZone: 'UTC',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
});

function partsFromMs(ms: number): CivilDateParts {
  return foldFormatParts(
    partsFormatter.formatToParts(new Date(ms)),
    { year: 0, month: 0, day: 0 },
    { month: -1 }
  );
}

const PROBE_MS = Date.UTC(2026, 0, 1);
const PROBE_PARTS = partsFromMs(PROBE_MS);

const MONTH_ANCHORS: readonly number[] = Array.from({ length: 12 }, (_, month) =>
  msFromParts({ year: PROBE_PARTS.year, month, day: 15 })
);

function monthStartMs(year: number, month: number): number {
  const monthDelta =
    (year - PROBE_PARTS.year) * 12 + (month - PROBE_PARTS.month);
  let ms = PROBE_MS + Math.round(monthDelta * SYNODIC_MONTH) * DAY_MS;
  for (let attempt = 0; attempt < 16; attempt++) {
    const candidate = partsFromMs(ms);
    if (
      candidate.year === year &&
      candidate.month === month &&
      candidate.day === 1
    ) {
      return ms;
    }
    const errorMonths =
      (candidate.year - year) * 12 + (candidate.month - month);
    ms -=
      Math.round((candidate.day - 1) + errorMonths * SYNODIC_MONTH) * DAY_MS;
  }
  throw new RangeError(
    `Not an islamic-umalqura date: ${year}-${month + 1}-1`
  );
}

function msFromParts(rawParts: CivilDateParts): number {
  const { year, month } = normalizeParts(rawParts.year, rawParts.month);
  const ms = monthStartMs(year, month) + (rawParts.day - 1) * DAY_MS;
  const landed = partsFromMs(ms);
  if (landed.year !== year || landed.month !== month || landed.day !== rawParts.day) {
    throw new RangeError(
      `Not an islamic-umalqura date: ${year}-${month + 1}-${rawParts.day}`
    );
  }
  return ms;
}

function monthLength(year: number, month: number): number {
  const next = shiftMonth(year, month, 1);
  const start = msFromParts({ year, month, day: 1 });
  const end = msFromParts({ year: next.year, month: next.month, day: 1 });
  return (end - start) / DAY_MS;
}

function toDayNumber(year: number, month: number, day: number): number {
  return msFromParts({ year, month, day }) / DAY_MS;
}

function fromDayNumber(dayNumber: number): CivilDateParts {
  return partsFromMs(dayNumber * DAY_MS);
}

export const islamicUmalquraAdapter: HazeDateAdapter = defineDayNumberAdapter({
  identifier: 'islamic-umalqura',
  label: 'an islamic-umalqura',
  normalizeMonth: normalizeParts,
  monthLength,
  toDayNumber,
  fromDayNumber,
  probeAnchors: MONTH_ANCHORS,
});
