
export type CalendarCell = {
  day: number;
  month: number;
  year: number;
  outside: boolean;
};

export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

export function addMonths(
  year: number,
  month: number,
  delta: number
): { year: number; month: number } {
  const total = year * 12 + month + delta;
  return { year: Math.floor(total / 12), month: ((total % 12) + 12) % 12 };
}

export function getLeadingDays(
  year: number,
  month: number,
  weekStart: number
): number {
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  return (firstDayOfWeek - weekStart + 7) % 7;
}

export function buildMonthCells(
  year: number,
  month: number,
  weekStart: number
): CalendarCell[] {
  const cells: CalendarCell[] = [];
  const daysInMonth = getDaysInMonth(year, month);
  const leadingDays = getLeadingDays(year, month, weekStart);
  const prev = addMonths(year, month, -1);
  const prevMonthDays = getDaysInMonth(prev.year, prev.month);

  for (let i = leadingDays - 1; i >= 0; i--) {
    cells.push({
      day: prevMonthDays - i,
      month: prev.month,
      year: prev.year,
      outside: true,
    });
  }
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push({ day, month, year, outside: false });
  }
  const remaining = 7 - (cells.length % 7);
  if (remaining < 7) {
    const next = addMonths(year, month, 1);
    for (let day = 1; day <= remaining; day++) {
      cells.push({ day, month: next.month, year: next.year, outside: true });
    }
  }
  return cells;
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

type WeekInfoSource = { getWeekInfo?: () => { firstDay: number } };

export function resolveWeekStart(
  locale: string | undefined,
  weekStartsOn: 0 | 1 | undefined
) {
  if (weekStartsOn !== undefined) return weekStartsOn;
  if (locale === undefined) return 0;
  try {
    const firstDay = (new Intl.Locale(locale) as WeekInfoSource).getWeekInfo?.()
      .firstDay;
    return firstDay === undefined || firstDay === 7 ? 0 : firstDay;
  } catch {
    return 0;
  }
}

export function getWeekdayLabels(locale: string | undefined, weekStart: number) {
  if (locale === undefined) {
    return Array.from({ length: 7 }, (_, i) => WEEKDAYS[(weekStart + i) % 7]!);
  }
  const fmt = new Intl.DateTimeFormat(locale, { weekday: 'short' });
  const byDay = Array.from({ length: 7 }, (_, day) =>
    fmt.format(new Date(2024, 0, 7 + day))
  );
  return Array.from({ length: 7 }, (_, i) => byDay[(weekStart + i) % 7]!);
}

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function addDays(date: Date, amount: number): Date {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() + amount,
    date.getHours(),
    date.getMinutes()
  );
}

export function addMinutes(date: Date, amount: number): Date {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    date.getHours(),
    date.getMinutes() + amount
  );
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function addMonthsToDate(date: Date, amount: number): Date {
  const shifted = addMonths(date.getFullYear(), date.getMonth(), amount);
  const day = Math.min(
    date.getDate(),
    getDaysInMonth(shifted.year, shifted.month)
  );
  return new Date(shifted.year, shifted.month, day);
}

export type ISOWeek = { year: number; week: number };

export function getISOWeek(
  year: number,
  month: number,
  day: number
): ISOWeek {
  const weekday = new Date(year, month, day).getDay();
  const isoWeekday = weekday === 0 ? 7 : weekday;
  const thursdayMs = Date.UTC(year, month, day + 4 - isoWeekday);
  const isoYear = new Date(thursdayMs).getUTCFullYear();
  const days = (thursdayMs - Date.UTC(isoYear, 0, 1)) / 86400000;
  return { year: isoYear, week: Math.floor(days / 7) + 1 };
}

export function getISOWeekStartDate(
  isoYear: number,
  week: number
): { year: number; month: number; day: number } {
  const jan4Weekday = new Date(Date.UTC(isoYear, 0, 4)).getUTCDay();
  const jan4IsoWeekday = jan4Weekday === 0 ? 7 : jan4Weekday;
  const mondayMs =
    Date.UTC(isoYear, 0, 4 - (jan4IsoWeekday - 1)) +
    (week - 1) * 7 * 86400000;
  const monday = new Date(mondayMs);
  return {
    year: monday.getUTCFullYear(),
    month: monday.getUTCMonth(),
    day: monday.getUTCDate(),
  };
}

export function formatDate(
  year: number,
  month: number,
  day: number
): string {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function formatDateOf(date: Date): string {
  return formatDate(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  );
}

export function formatMonthValue(year: number, month: number): string {
  return `${year}-${String(month + 1).padStart(2, '0')}`;
}

export function parseMonthValue(
  value: string
): { year: number; month: number } | null {
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  if (month < 0 || month > 11) return null;
  return { year, month };
}

export function formatQuarterValue(year: number, quarter: number): string {
  return `${year}-Q${quarter}`;
}

export function parseQuarterValue(
  value: string
): { year: number; quarter: number } | null {
  const match = /^(\d{4})-Q([1-4])$/.exec(value);
  if (!match) return null;
  return { year: Number(match[1]), quarter: Number(match[2]) };
}

export function formatYearValue(year: number): string {
  return String(year);
}

export function parseYearValue(value: string): { year: number } | null {
  const match = /^(\d{4})$/.exec(value);
  if (!match) return null;
  return { year: Number(match[1]) };
}

export function formatWeekValue(isoYear: number, week: number): string {
  return `${isoYear}-W${String(week).padStart(2, '0')}`;
}

export function parseWeekValue(value: string): ISOWeek | null {
  const match = /^(\d{4})-W(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const week = Number(match[2]);
  if (week < 1 || week > 53) return null;
  const monday = getISOWeekStartDate(year, week);
  const identity = getISOWeek(monday.year, monday.month, monday.day);
  if (identity.year !== year || identity.week !== week) return null;
  return { year, week };
}

export function weekStartDate(value: string): Date | null {
  const week = parseWeekValue(value);
  if (!week) return null;
  const monday = getISOWeekStartDate(week.year, week.week);
  return new Date(monday.year, monday.month, monday.day);
}

export function parseCivilDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  if (month < 0 || month > 11) return null;
  if (day < 1 || day > getDaysInMonth(year, month)) return null;
  const date = new Date(year, month, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}
