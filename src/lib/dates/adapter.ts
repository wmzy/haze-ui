import { addMonths as shiftMonth, getDaysInMonth as monthLength } from '../utils/date-math';

export function normalizeParts(
  year: number,
  month: number
): { year: number; month: number } {
  return shiftMonth(year, month, 0);
}

export type CivilDateParts = {
  year: number;
  month: number;
  day: number;
};

export type HazeCalendarIdentifier =
  | 'gregory'
  | 'islamic-umalqura'
  | 'persian'
  | 'hebrew'
  | 'japanese'
  | 'buddhist'
  | 'ethiopic';

export type MonthNameStyle = 'long' | 'short' | 'narrow';

export type HazeDateAdapter = {
  readonly identifier: HazeCalendarIdentifier;

  fromGregorian(date: Date): CivilDateParts;

  toGregorian(parts: CivilDateParts): Date;

  getDaysInMonth(year: number, month: number): number;

  addMonths(parts: CivilDateParts, delta: number): CivilDateParts;

  /** Number of months in a calendar year (13 for Ethiopic and Hebrew leap years). */
  monthsInYear?(year: number): number;

  monthNames(locale?: string, style?: MonthNameStyle): string[];

  era?(year: number, locale?: string): string;
};

export function eraOfDate(
  date: Date,
  calendar: HazeCalendarIdentifier,
  locale: string
): string {
  const parts = new Intl.DateTimeFormat(locale, {
    calendar,
    era: 'short',
    timeZone: 'UTC',
  }).formatToParts(date);
  for (const part of parts) {
    if (part.type === 'era') return part.value;
  }
  return '';
}

export function utcCivilMs(year: number, month: number, day: number): number {
  const date = new Date(0);
  date.setUTCFullYear(year, month, day);
  return date.getTime();
}

export function localMidnightOf(ms: number): Date {
  const utc = new Date(ms);
  const year = utc.getUTCFullYear();
  const month = utc.getUTCMonth();
  const day = utc.getUTCDate();
  const date = new Date(year, month, day);
  if (year >= 0 && year <= 99) {
    date.setFullYear(year, month, day);
  }
  return date;
}

export const DAY_MS = 86400000;

export const UNIX_EPOCH_JDN = 2440588;

export function sampleMonthNames(
  calendar: HazeCalendarIdentifier,
  locale: string,
  style: MonthNameStyle,
  anchors: readonly number[]
): string[] {
  const fmt = new Intl.DateTimeFormat(locale, {
    calendar,
    month: style,
    timeZone: 'UTC',
  });
  return anchors.map((ms) => fmt.format(new Date(ms)));
}

export function assertCivilDate(
  parts: CivilDateParts,
  normalized: { year: number; month: number },
  monthLength: (year: number, month: number) => number,
  label: string
): void {
  if (
    parts.day < 1 ||
    parts.day > monthLength(normalized.year, normalized.month)
  ) {
    throw new RangeError(
      `Not ${label} date: ${parts.year}-${parts.month + 1}-${parts.day}`
    );
  }
}

export function clampMonthShift(
  parts: CivilDateParts,
  delta: number,
  monthLength: (year: number, month: number) => number,
  monthsPerYear = 12
): CivilDateParts {
  const total = parts.year * monthsPerYear + parts.month + delta;
  const year = Math.floor(total / monthsPerYear);
  const month = ((total % monthsPerYear) + monthsPerYear) % monthsPerYear;
  return {
    year,
    month,
    day: Math.min(parts.day, monthLength(year, month)),
  };
}

export function foldFormatParts<T extends Record<string, number>>(
  formatted: readonly Intl.DateTimeFormatPart[],
  parts: T,
  offsets?: Readonly<Partial<Record<keyof T, number>>>
): T {
  const target: Record<string, number> = parts;
  for (const part of formatted) {
    if (part.type in target) {
      target[part.type] =
        Number(part.value) + (offsets?.[part.type as keyof T] ?? 0);
    }
  }
  return parts;
}

const GREGORIAN_LIKE_MONTH_ANCHORS: readonly number[] = Array.from(
  { length: 12 },
  (_, month) => Date.UTC(2026, month, 15)
);

export function makeGregorianLikeAdapter(
  identifier: HazeCalendarIdentifier,
  calendar: HazeCalendarIdentifier,
  yearOffset = 0,
  eraAnchor: { month: number; day: number } = { month: 0, day: 1 }
): HazeDateAdapter {
  return {
    identifier,

    fromGregorian(date) {
      return {
        year: date.getFullYear() + yearOffset,
        month: date.getMonth(),
        day: date.getDate(),
      };
    },

    toGregorian(parts) {
      const shifted = normalizeParts(parts.year - yearOffset, parts.month);
      assertCivilDate(parts, shifted, monthLength, `a ${identifier}`);
      return localMidnightOf(
        utcCivilMs(shifted.year, shifted.month, parts.day)
      );
    },

    getDaysInMonth:
      yearOffset === 0
        ? monthLength
        : (year: number, month: number) =>
            monthLength(year - yearOffset, month),

    addMonths(parts, delta) {
      return clampMonthShift(parts, delta, (year, month) =>
        monthLength(year - yearOffset, month)
      );
    },

    monthsInYear() {
      return 12;
    },

    monthNames(locale = 'en', style: MonthNameStyle = 'long') {
      return sampleMonthNames(
        calendar,
        locale,
        style,
        GREGORIAN_LIKE_MONTH_ANCHORS
      );
    },

    era(year, locale = 'en') {
      return eraOfDate(
        new Date(
          utcCivilMs(year - yearOffset, eraAnchor.month, eraAnchor.day)
        ),
        calendar,
        locale
      );
    },
  };
}

export type DayNumberAdapterSpec = {
  identifier: HazeCalendarIdentifier;
  label: string;
  normalizeMonth: (year: number, month: number) => {
    year: number;
    month: number;
  };
  monthLength: (year: number, month: number) => number;
  toDayNumber: (year: number, month: number, day: number) => number;
  fromDayNumber: (dayNumber: number) => CivilDateParts;
  probeAnchors: readonly number[];
  monthsPerYear?: number;
  monthsInYear?: (year: number) => number;
  addMonths?: (parts: CivilDateParts, delta: number) => CivilDateParts;
};

export function defineDayNumberAdapter(
  spec: DayNumberAdapterSpec
): HazeDateAdapter {
  return {
    identifier: spec.identifier,

    fromGregorian(date) {
      const ms = utcCivilMs(
        date.getFullYear(),
        date.getMonth(),
        date.getDate()
      );
      return spec.fromDayNumber(Math.floor(ms / DAY_MS));
    },

    toGregorian(parts) {
      const normalized = spec.normalizeMonth(parts.year, parts.month);
      assertCivilDate(parts, normalized, spec.monthLength, spec.label);
      return localMidnightOf(
        spec.toDayNumber(normalized.year, normalized.month, parts.day) *
          DAY_MS
      );
    },

    getDaysInMonth(year, month) {
      const normalized = spec.normalizeMonth(year, month);
      return spec.monthLength(normalized.year, normalized.month);
    },

    addMonths:
      spec.addMonths ??
      ((parts, delta) =>
        clampMonthShift(
          parts,
          delta,
          spec.monthLength,
          spec.monthsPerYear
        )),

    monthsInYear:
      spec.monthsInYear ?? (() => spec.monthsPerYear ?? 12),

    monthNames(locale = 'en', style: MonthNameStyle = 'long') {
      return sampleMonthNames(
        spec.identifier,
        locale,
        style,
        spec.probeAnchors
      );
    },

    era(year, locale = 'en') {
      return eraOfDate(
        new Date(spec.toDayNumber(year, 0, 1) * DAY_MS),
        spec.identifier,
        locale
      );
    },
  };
}
