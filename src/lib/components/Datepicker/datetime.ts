
import { parseCivilDate } from '../../utils/date-math';
import { pad2 } from '../../utils/time-math';

const DATE_TIME_PATTERN =
  /^(\d{4}-\d{2}-\d{2}) (2[0-3]|[01]\d):([0-5]\d)(?::([0-5]\d))?$/;

export function splitDateTimeValue(
  value: string
): { date: string; time: string | null } | null {
  const withTime = DATE_TIME_PATTERN.exec(value);
  if (withTime) {
    const date = withTime[1]!;
    if (!parseCivilDate(date)) return null;
    const time =
      withTime[4] !== undefined
        ? `${withTime[2]}:${withTime[3]}:${withTime[4]}`
        : `${withTime[2]}:${withTime[3]}`;
    return { date, time };
  }
  return parseCivilDate(value) ? { date: value, time: null } : null;
}

export function formatDateTimeValue(date: string, time: string): string {
  return `${date} ${time}`;
}

export function normalizeTime(time: string, seconds: boolean): string {
  if (seconds) return time.length === 5 ? `${time}:00` : time;
  return time.slice(0, 5);
}

export function timeOf(date: Date, seconds: boolean): string {
  const base = `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
  return seconds ? `${base}:${pad2(date.getSeconds())}` : base;
}

export function applyTimeToCivilDate(date: Date, time: string): Date {
  const [hours = '0', minutes = '0', seconds = '0'] = time.split(':');
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    Number(hours),
    Number(minutes),
    Number(seconds)
  );
}
