import type { CalendarCell } from './date-math';

import {
  addMonths,
  buildMonthCells,
  formatDate,
  formatMonthValue,
  formatQuarterValue,
  formatWeekValue,
  formatYearValue,
  getDaysInMonth,
  getISOWeek,
  getISOWeekStartDate,
  getLeadingDays,
  parseCivilDate,
  parseMonthValue,
  parseQuarterValue,
  parseWeekValue,
  parseYearValue,
  weekStartDate,
} from './date-math';

const ORIGINAL_TZ = process.env.TZ;

function setTZ(tz: string) {
  process.env.TZ = tz;
}

function restoreTZ() {
  if (ORIGINAL_TZ === undefined) delete process.env.TZ;
  else process.env.TZ = ORIGINAL_TZ;
}

const WEEKDAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

function weekdayName(year: number, month: number, day: number) {
  return WEEKDAY_NAMES[new Date(year, month, day).getDay()]!;
}

function range(from: number, to: number) {
  return Array.from({ length: to - from + 1 }, (_, i) => from + i);
}

function datesOf(cells: CalendarCell[]) {
  return cells.map((c) => formatDate(c.year, c.month, c.day));
}

function expectMonthGrid(year: number, month: number, weekStart: 0 | 1) {
  const cells = buildMonthCells(year, month, weekStart);
  const daysInMonth = getDaysInMonth(year, month);
  const leading = getLeadingDays(year, month, weekStart);
  const prev = addMonths(year, month, -1);
  const prevDays = getDaysInMonth(prev.year, prev.month);
  const next = addMonths(year, month, 1);

  expect(cells.length % 7).toBe(0);
  expect(cells.length).toBe(Math.ceil((leading + daysInMonth) / 7) * 7);

  const inside = cells.filter((c) => !c.outside);
  expect(inside.map((c) => c.day)).toEqual(range(1, daysInMonth));
  expect(
    inside.every((c) => c.year === year && c.month === month)
  ).toBe(true);

  const leadingCells = cells.slice(0, leading);
  expect(leadingCells.map((c) => c.day)).toEqual(range(prevDays - leading + 1, prevDays));
  expect(
    leadingCells.every(
      (c) => c.year === prev.year && c.month === prev.month && c.outside
    )
  ).toBe(true);

  const trailing = cells.length - leading - daysInMonth;
  const trailingCells = cells.slice(leading + daysInMonth);
  expect(trailingCells.map((c) => c.day)).toEqual(
    trailing > 0 ? range(1, trailing) : []
  );
  expect(
    trailingCells.every(
      (c) => c.year === next.year && c.month === next.month && c.outside
    )
  ).toBe(true);

  const misaligned = cells
    .map((cell, i) => {
      const dt = new Date(cell.year, cell.month, cell.day);
      const roundTrip =
        dt.getFullYear() === cell.year &&
        dt.getMonth() === cell.month &&
        dt.getDate() === cell.day;
      const inColumn = dt.getDay() === (weekStart + i) % 7;
      return roundTrip && inColumn ? null : { i, cell, dt: dt.toString() };
    })
    .filter((v) => v !== null);
  expect(misaligned).toEqual([]);

  return cells;
}

describe('date math', () => {
  describe('in UTC (baseline)', () => {
    beforeAll(() => setTZ('UTC'));
    afterAll(restoreTZ);

    it('formats civil dates as zero-padded YYYY-MM-DD', () => {
      expect(formatDate(2026, 0, 5)).toBe('2026-01-05');
      expect(formatDate(2026, 11, 31)).toBe('2026-12-31');
      expect(formatDate(2028, 1, 29)).toBe('2028-02-29');
    });

    it('returns the true length of each month', () => {
      expect(getDaysInMonth(2026, 0)).toBe(31);
      expect(getDaysInMonth(2026, 1)).toBe(28);
      expect(getDaysInMonth(2026, 3)).toBe(30);
      expect(getDaysInMonth(2028, 1)).toBe(29);
      expect(getDaysInMonth(2027, 1)).toBe(28);
      expect(getDaysInMonth(2000, 1)).toBe(29);
      expect(getDaysInMonth(1900, 1)).toBe(28);
      expect(getDaysInMonth(2100, 1)).toBe(28);
    });

    it('normalizes out-of-range months to the adjacent month', () => {
      expect(getDaysInMonth(2027, -1)).toBe(31);
      expect(getDaysInMonth(2026, 12)).toBe(31);
    });

    it('shifts views by months with year carry and no day rollover', () => {
      expect(addMonths(2026, 11, 1)).toEqual({ year: 2027, month: 0 });
      expect(addMonths(2027, 0, -1)).toEqual({ year: 2026, month: 11 });
      expect(addMonths(2026, 0, -1)).toEqual({ year: 2025, month: 11 });
      expect(addMonths(2026, 0, 12)).toEqual({ year: 2027, month: 0 });
      expect(addMonths(2026, 0, 13)).toEqual({ year: 2027, month: 1 });
      expect(addMonths(2026, 5, 0)).toEqual({ year: 2026, month: 5 });
    });

    it('navigating from January 31 lands on a February grid ending at 02-28', () => {
      expect(addMonths(2026, 0, 1)).toEqual({ year: 2026, month: 1 });
      const cells = buildMonthCells(2026, 1, 0);
      const inside = cells.filter((c) => !c.outside);
      expect(inside).toHaveLength(28);
      expect(formatDate(2026, 1, Math.max(...inside.map((c) => c.day)))).toBe('2026-02-28');
      expect(datesOf(cells)).not.toContain('2026-02-29');
      expect(datesOf(cells)).not.toContain('2026-03-01');
    });

    it('navigating from March 31 lands on an April grid ending at 04-30', () => {
      expect(addMonths(2026, 2, 1)).toEqual({ year: 2026, month: 3 });
      const cells = buildMonthCells(2026, 3, 0);
      const inside = cells.filter((c) => !c.outside);
      expect(inside).toHaveLength(30);
      expect(formatDate(2026, 3, Math.max(...inside.map((c) => c.day)))).toBe('2026-04-30');
      expect(datesOf(cells)).not.toContain('2026-04-31');
    });

    it('renders the leap day 2028-02-29 (a Tuesday) in the grid', () => {
      expect(weekdayName(2028, 1, 29)).toBe('Tue');
      const cells = expectMonthGrid(2028, 1, 0);
      expect(cells).toContainEqual({ day: 29, month: 1, year: 2028, outside: false });
      expect(datesOf(cells.slice(0, 2))).toEqual(['2028-01-30', '2028-01-31']);
      expect(datesOf(cells.slice(28, 35))).toEqual([
        '2028-02-27',
        '2028-02-28',
        '2028-02-29',
        '2028-03-01',
        '2028-03-02',
        '2028-03-03',
        '2028-03-04',
      ]);
    });

    it('computes leading days for weekStart 0 and 1 across first-day weekdays', () => {
      const expected: [number, number, number, number][] = [
        [2026, 0, 4, 3],
        [2026, 1, 0, 6],
        [2026, 2, 0, 6],
        [2026, 3, 3, 2],
        [2026, 4, 5, 4],
        [2026, 7, 6, 5],
        [2026, 9, 4, 3],
        [2026, 10, 0, 6],
        [2026, 11, 2, 1],
      ];
      for (const [y, m, lead0, lead1] of expected) {
        expect(getLeadingDays(y, m, 0)).toBe(lead0);
        expect(getLeadingDays(y, m, 1)).toBe(lead1);
      }
    });

    it('renders March 2026 Monday-first with February 23–28 leading', () => {
      const cells = expectMonthGrid(2026, 2, 1);
      expect(cells).toHaveLength(42);
      expect(datesOf(cells.slice(0, 6))).toEqual([
        '2026-02-23',
        '2026-02-24',
        '2026-02-25',
        '2026-02-26',
        '2026-02-27',
        '2026-02-28',
      ]);
      expect(datesOf(cells.slice(37))).toEqual([
        '2026-04-01',
        '2026-04-02',
        '2026-04-03',
        '2026-04-04',
        '2026-04-05',
      ]);
    });

    it('does not pad a February that fills its rows exactly', () => {
      const cells = expectMonthGrid(2026, 1, 0);
      expect(cells).toHaveLength(28);
      expect(datesOf(cells.slice(-1))).toEqual(['2026-02-28']);
    });

    it('carries the year across the December → January boundary in the grid', () => {
      const dec = expectMonthGrid(2026, 11, 0);
      expect(datesOf(dec.slice(-2))).toEqual(['2027-01-01', '2027-01-02']);
      const jan = expectMonthGrid(2027, 0, 0);
      expect(datesOf(jan.slice(0, 5))).toEqual([
        '2026-12-27',
        '2026-12-28',
        '2026-12-29',
        '2026-12-30',
        '2026-12-31',
      ]);
    });

    it('aligns every cell to its weekday column across 2026–2028', () => {
      for (const weekStart of [0, 1] as const) {
        for (const year of [2026, 2027, 2028]) {
          for (let month = 0; month < 12; month++) {
            expectMonthGrid(year, month, weekStart);
          }
        }
      }
    });
  });

  describe('in America/New_York', () => {
    beforeAll(() => setTZ('America/New_York'));
    afterAll(restoreTZ);

    it('is actually running in the switched zone (spring forward 2026-03-08, fall back 2026-11-01)', () => {
      expect(new Date(2026, 2, 8).getTimezoneOffset()).toBe(300);
      expect(new Date(2026, 2, 9).getTimezoneOffset()).toBe(240);
      expect(new Date(2026, 10, 1).getTimezoneOffset()).toBe(240);
      expect(new Date(2026, 10, 2).getTimezoneOffset()).toBe(300);
    });

    it('renders March 2026 with the spring-forward Sunday in place', () => {
      expect(weekdayName(2026, 2, 8)).toBe('Sun');
      expect(getDaysInMonth(2026, 2)).toBe(31);
      const cells = expectMonthGrid(2026, 2, 0);
      expect(datesOf(cells.slice(7, 14))).toEqual([
        '2026-03-08',
        '2026-03-09',
        '2026-03-10',
        '2026-03-11',
        '2026-03-12',
        '2026-03-13',
        '2026-03-14',
      ]);
    });

    it('renders November 2026 with the fall-back Sunday in place', () => {
      expect(weekdayName(2026, 10, 1)).toBe('Sun');
      expect(getDaysInMonth(2026, 10)).toBe(30);
      const cells = expectMonthGrid(2026, 10, 0);
      expect(datesOf(cells.slice(0, 7))).toEqual([
        '2026-11-01',
        '2026-11-02',
        '2026-11-03',
        '2026-11-04',
        '2026-11-05',
        '2026-11-06',
        '2026-11-07',
      ]);
    });

    it('keeps weekday alignment across every US transition of 2026–2028', () => {
      for (const weekStart of [0, 1] as const) {
        for (const year of [2026, 2027, 2028]) {
          for (let month = 0; month < 12; month++) {
            expectMonthGrid(year, month, weekStart);
          }
        }
      }
    });

    it('parses value strings as local civil dates (UTC-midnight shift)', () => {
      const parsed = parseCivilDate('2026-03-01')!;
      expect(parsed.getFullYear()).toBe(2026);
      expect(parsed.getMonth()).toBe(2);
      expect(parsed.getDate()).toBe(1);
      expect(formatDate(parsed.getFullYear(), parsed.getMonth(), parsed.getDate())).toBe(
        '2026-03-01'
      );
    });
  });

  describe('parseCivilDate validation (zone-independent)', () => {
    beforeAll(() => setTZ('UTC'));
    afterAll(restoreTZ);

    it('accepts real calendar dates including leap days', () => {
      const leap = parseCivilDate('2028-02-29')!;
      expect([leap.getFullYear(), leap.getMonth(), leap.getDate()]).toEqual([
        2028, 1, 29,
      ]);
      expect(parseCivilDate('2027-02-28')).not.toBeNull();
    });

    it('rejects impossible dates, malformed input, and out-of-range parts', () => {
      expect(parseCivilDate('2026-02-30')).toBeNull();
      expect(parseCivilDate('2027-02-29')).toBeNull();
      expect(parseCivilDate('2026-13-01')).toBeNull();
      expect(parseCivilDate('2026-00-10')).toBeNull();
      expect(parseCivilDate('2026-04-31')).toBeNull();
      expect(parseCivilDate('2026-4-05')).toBeNull();
      expect(parseCivilDate('')).toBeNull();
      expect(parseCivilDate('not a date')).toBeNull();
      expect(parseCivilDate('2026/03/01')).toBeNull();
    });
  });

  describe('in Europe/Berlin', () => {
    beforeAll(() => setTZ('Europe/Berlin'));
    afterAll(restoreTZ);

    it('is actually running in the switched zone (2026-03-29 and 2026-10-25 transitions)', () => {
      expect(new Date(2026, 2, 29).getTimezoneOffset()).toBe(-60);
      expect(new Date(2026, 2, 30).getTimezoneOffset()).toBe(-120);
      expect(new Date(2026, 9, 25).getTimezoneOffset()).toBe(-120);
      expect(new Date(2026, 9, 26).getTimezoneOffset()).toBe(-60);
    });

    it('renders March 2026 with the spring-forward row crossing into April', () => {
      expect(weekdayName(2026, 2, 29)).toBe('Sun');
      const cells = expectMonthGrid(2026, 2, 0);
      expect(datesOf(cells.slice(28, 35))).toEqual([
        '2026-03-29',
        '2026-03-30',
        '2026-03-31',
        '2026-04-01',
        '2026-04-02',
        '2026-04-03',
        '2026-04-04',
      ]);
    });

    it('renders October 2026 with the fall-back Sunday mid-month', () => {
      expect(weekdayName(2026, 9, 25)).toBe('Sun');
      const cells = expectMonthGrid(2026, 9, 0);
      expect(cells).toHaveLength(35);
      expect(datesOf(cells.slice(28, 35))).toEqual([
        '2026-10-25',
        '2026-10-26',
        '2026-10-27',
        '2026-10-28',
        '2026-10-29',
        '2026-10-30',
        '2026-10-31',
      ]);
    });

    it('keeps weekday alignment across every EU transition of 2026–2028', () => {
      for (const weekStart of [0, 1] as const) {
        for (const year of [2026, 2027, 2028]) {
          for (let month = 0; month < 12; month++) {
            expectMonthGrid(year, month, weekStart);
          }
        }
      }
    });
  });

  describe('in Australia/Sydney', () => {
    beforeAll(() => setTZ('Australia/Sydney'));
    afterAll(restoreTZ);

    it('is actually running in the switched zone (southern transitions 2026-04-05 and 2026-10-04)', () => {
      expect(new Date(2026, 3, 5).getTimezoneOffset()).toBe(-660);
      expect(new Date(2026, 3, 6).getTimezoneOffset()).toBe(-600);
      expect(new Date(2026, 9, 4).getTimezoneOffset()).toBe(-600);
      expect(new Date(2026, 9, 5).getTimezoneOffset()).toBe(-660);
    });

    it('renders April 2026 with the fall-back Sunday leading week 2', () => {
      expect(weekdayName(2026, 3, 5)).toBe('Sun');
      expect(getDaysInMonth(2026, 3)).toBe(30);
      const cells = expectMonthGrid(2026, 3, 0);
      expect(datesOf(cells.slice(0, 3))).toEqual([
        '2026-03-29',
        '2026-03-30',
        '2026-03-31',
      ]);
      expect(datesOf(cells.slice(7, 14))).toEqual([
        '2026-04-05',
        '2026-04-06',
        '2026-04-07',
        '2026-04-08',
        '2026-04-09',
        '2026-04-10',
        '2026-04-11',
      ]);
    });

    it('renders October 2026 with the spring-forward Sunday leading week 2', () => {
      expect(weekdayName(2026, 9, 4)).toBe('Sun');
      const cells = expectMonthGrid(2026, 9, 0);
      expect(datesOf(cells.slice(0, 7))).toEqual([
        '2026-09-27',
        '2026-09-28',
        '2026-09-29',
        '2026-09-30',
        '2026-10-01',
        '2026-10-02',
        '2026-10-03',
      ]);
      expect(datesOf(cells.slice(7, 14))).toEqual([
        '2026-10-04',
        '2026-10-05',
        '2026-10-06',
        '2026-10-07',
        '2026-10-08',
        '2026-10-09',
        '2026-10-10',
      ]);
    });

    it('keeps weekday alignment across every Australian transition of 2026–2028', () => {
      for (const weekStart of [0, 1] as const) {
        for (const year of [2026, 2027, 2028]) {
          for (let month = 0; month < 12; month++) {
            expectMonthGrid(year, month, weekStart);
          }
        }
      }
    });
  });

  describe('ISO week numbers', () => {
    const EXPECTED: [number, number, number, number][] = [
      [2026, 0, 1, 1],
      [2026, 0, 4, 1],
      [2025, 11, 31, 1],
      [2021, 0, 1, 53],
      [2021, 0, 2, 53],
      [2021, 0, 3, 53],
      [2021, 0, 4, 1],
      [2027, 0, 1, 53],
      [2026, 11, 28, 53],
      [2026, 11, 31, 53],
      [2024, 11, 29, 52],
      [2025, 5, 15, 24],
      [2024, 6, 4, 27],
    ];

    describe('in UTC (baseline)', () => {
      beforeAll(() => setTZ('UTC'));
      afterAll(restoreTZ);

      it('matches the ISO 8601 boundary fixtures', () => {
        for (const [year, month, day, week] of EXPECTED) {
          expect(getISOWeek(year, month, day).week).toBe(week);
        }
      });

      it('counts 52/53 whole weeks across a full ISO year', () => {
        expect(getISOWeek(2026, 11, 31).week).toBe(53);
        expect(getISOWeek(2025, 11, 28).week).toBe(52);
      });
    });

    describe('in America/New_York', () => {
      beforeAll(() => setTZ('America/New_York'));
      afterAll(restoreTZ);

      it('is actually running in the switched zone (2026-03-08 transition)', () => {
        expect(new Date(2026, 2, 8).getTimezoneOffset()).toBe(300);
      });

      it('keeps the boundary fixtures stable west of UTC', () => {
        for (const [year, month, day, week] of EXPECTED) {
          expect(getISOWeek(year, month, day).week).toBe(week);
        }
      });
    });

    describe('in Asia/Shanghai', () => {
      beforeAll(() => setTZ('Asia/Shanghai'));
      afterAll(restoreTZ);

      it('is actually running in the switched zone (UTC+8, no DST)', () => {
        expect(new Date(2026, 0, 1).getTimezoneOffset()).toBe(-480);
      });

      it('keeps the boundary fixtures stable east of UTC', () => {
        for (const [year, month, day, week] of EXPECTED) {
          expect(getISOWeek(year, month, day).week).toBe(week);
        }
      });
    });
  });
});

describe('picker-mode value serialization', () => {
  describe('month values', () => {
    it('round-trips every month of a year, zero-padded', () => {
      for (const month of range(0, 11)) {
        const value = formatMonthValue(2026, month);
        expect(value).toBe(`2026-${String(month + 1).padStart(2, '0')}`);
        expect(parseMonthValue(value)).toEqual({ year: 2026, month });
      }
      expect(formatMonthValue(-5, 11)).toBe('-5-12');
      expect(parseMonthValue('-5-12')).toBeNull();
    });

    it('rejects anything that is not a real YYYY-MM month', () => {
      expect(parseMonthValue('2026-13')).toBeNull();
      expect(parseMonthValue('2026-00')).toBeNull();
      expect(parseMonthValue('2026-3')).toBeNull();
      expect(parseMonthValue('2026-03-15')).toBeNull();
      expect(parseMonthValue('202603')).toBeNull();
      expect(parseMonthValue('')).toBeNull();
    });
  });

  describe('quarter values', () => {
    it('round-trips every quarter, 1-based', () => {
      for (const quarter of range(1, 4)) {
        const value = formatQuarterValue(2026, quarter);
        expect(value).toBe(`2026-Q${quarter}`);
        expect(parseQuarterValue(value)).toEqual({ year: 2026, quarter });
      }
    });

    it('rejects out-of-range and differently shaped quarters', () => {
      expect(parseQuarterValue('2026-Q0')).toBeNull();
      expect(parseQuarterValue('2026-Q5')).toBeNull();
      expect(parseQuarterValue('2026-q2')).toBeNull();
      expect(parseQuarterValue('2026-Q')).toBeNull();
      expect(parseQuarterValue('2026-2')).toBeNull();
    });
  });

  describe('year values', () => {
    it('round-trips a four-digit year', () => {
      expect(formatYearValue(2026)).toBe('2026');
      expect(parseYearValue('2026')).toEqual({ year: 2026 });
    });

    it('rejects non-four-digit years', () => {
      expect(parseYearValue('20266')).toBeNull();
      expect(parseYearValue('226')).toBeNull();
      expect(parseYearValue('2026-01')).toBeNull();
    });
  });

  it('keeps each mode strict about the other modes serializations', () => {
    expect(parseMonthValue('2026-03-15')).toBeNull();
    expect(parseMonthValue('2026-Q1')).toBeNull();
    expect(parseQuarterValue('2026-03')).toBeNull();
    expect(parseYearValue('2026-03')).toBeNull();
    expect(parseCivilDate('2026-03')).toBeNull();
    expect(parseCivilDate('2026-Q1')).toBeNull();
    expect(parseCivilDate('2026')).toBeNull();
  });
});

describe('week values and ISO week identity', () => {
  describe('getISOWeek', () => {
    it('pairs the week number with its ISO week-numbering year at the edges', () => {
      expect(getISOWeek(2025, 11, 31)).toEqual({ year: 2026, week: 1 });
      expect(getISOWeek(2027, 0, 1)).toEqual({ year: 2026, week: 53 });
      expect(getISOWeek(2026, 8, 10)).toEqual({ year: 2026, week: 37 });
    });
  });

  describe('getISOWeekStartDate', () => {
    it('returns the Monday of the requested ISO week', () => {
      expect(getISOWeekStartDate(2026, 1)).toEqual({
        year: 2025,
        month: 11,
        day: 29,
      });
      expect(getISOWeekStartDate(2026, 37)).toEqual({
        year: 2026,
        month: 8,
        day: 7,
      });
      const monday = getISOWeekStartDate(2025, 20);
      expect(
        new Date(monday.year, monday.month, monday.day).getDay()
      ).toBe(1);
    });

    it('round-trips every week of a 52-week and a 53-week ISO year', () => {
      for (const [year, weeks] of [
        [2025, 52],
        [2026, 53],
      ] as const) {
        for (const week of range(1, weeks)) {
          const monday = getISOWeekStartDate(year, week);
          expect(getISOWeek(monday.year, monday.month, monday.day)).toEqual(
            { year, week }
          );
          expect(
            new Date(monday.year, monday.month, monday.day).getDay()
          ).toBe(1);
        }
        const beyond = getISOWeekStartDate(year, weeks + 1);
        expect(getISOWeek(beyond.year, beyond.month, beyond.day)).not.toEqual(
          { year, week: weeks + 1 }
        );
      }
    });

    it('keeps the Monday stable west of UTC (America/New_York)', () => {
      process.env.TZ = 'America/New_York';
      try {
        expect(new Date(2026, 2, 8).getTimezoneOffset()).toBe(300);
        expect(getISOWeekStartDate(2026, 37)).toEqual({
          year: 2026,
          month: 8,
          day: 7,
        });
        expect(getISOWeek(2025, 11, 31)).toEqual({ year: 2026, week: 1 });
      } finally {
        restoreTZ();
      }
    });
  });

  describe('formatWeekValue / parseWeekValue', () => {
    it('round-trips every week of a year, zero-padded', () => {
      for (const week of range(1, 52)) {
        const value = formatWeekValue(2025, week);
        expect(value).toBe(`2025-W${String(week).padStart(2, '0')}`);
        expect(parseWeekValue(value)).toEqual({ year: 2025, week });
      }
      expect(formatWeekValue(2026, 53)).toBe('2026-W53');
      expect(parseWeekValue('2026-W53')).toEqual({ year: 2026, week: 53 });
    });

    it('rejects weeks that do not exist in the given ISO year', () => {
      expect(parseWeekValue('2025-W53')).toBeNull();
    });

    it('rejects out-of-range and differently shaped weeks', () => {
      expect(parseWeekValue('2026-W00')).toBeNull();
      expect(parseWeekValue('2026-W54')).toBeNull();
      expect(parseWeekValue('2026-W1')).toBeNull();
      expect(parseWeekValue('2026-w05')).toBeNull();
      expect(parseWeekValue('2026W05')).toBeNull();
      expect(parseWeekValue('26-W05')).toBeNull();
      expect(parseWeekValue('2026-W')).toBeNull();
      expect(parseWeekValue('')).toBeNull();
    });

    it('stays strict about the other modes serializations', () => {
      expect(parseWeekValue('2026-03-15')).toBeNull();
      expect(parseWeekValue('2026-03')).toBeNull();
      expect(parseWeekValue('2026-Q1')).toBeNull();
      expect(parseWeekValue('2026')).toBeNull();
      expect(parseMonthValue('2026-W05')).toBeNull();
      expect(parseCivilDate('2026-W05')).toBeNull();
    });
  });

  describe('weekStartDate', () => {
    it('resolves a week value to its Monday as a local-midnight Date', () => {
      expect(weekStartDate('2026-W01')).toEqual(new Date(2025, 11, 29));
      expect(weekStartDate('2026-W37')).toEqual(new Date(2026, 8, 7));
      expect(weekStartDate('2026-W37')!.getDay()).toBe(1);
    });

    it('rejects the same values parseWeekValue rejects', () => {
      expect(weekStartDate('2025-W53')).toBeNull();
      expect(weekStartDate('2026-W00')).toBeNull();
      expect(weekStartDate('2026-W1')).toBeNull();
      expect(weekStartDate('2026-03-15')).toBeNull();
      expect(weekStartDate('')).toBeNull();
    });
  });
});
