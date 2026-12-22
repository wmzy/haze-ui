
export type TimeParts = { hour: number; minute: number; second: number };

export type TimePickerFormat = 'HH:mm' | 'HH:mm:ss';

const TIME_PATTERN = /^(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?$/;

export function parseTimeValue(value: string): TimeParts | null {
  const match = TIME_PATTERN.exec(value);
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  const second = match[3] === undefined ? 0 : Number(match[3]);
  if (hour > 23 || minute > 59 || second > 59) return null;
  return { hour, minute, second };
}

export function formatTimeValue(
  parts: TimeParts,
  format: TimePickerFormat
): string {
  const h = String(parts.hour).padStart(2, '0');
  const m = String(parts.minute).padStart(2, '0');
  if (format === 'HH:mm:ss') {
    return `${h}:${m}:${String(parts.second).padStart(2, '0')}`;
  }
  return `${h}:${m}`;
}

export function to12Hour(hour: number): number {
  const remainder = hour % 12;
  return remainder === 0 ? 12 : remainder;
}

export function from12Hour(hour12: number, pm: boolean): number {
  const h = hour12 % 12;
  return pm ? h + 12 : h;
}

export function stepValues(max: number, step: number): number[] {
  const stride = Math.max(1, Math.trunc(step));
  const values: number[] = [];
  for (let v = 0; v <= max; v += stride) values.push(v);
  return values;
}

export function hour12Values(step: number): number[] {
  const stride = Math.max(1, Math.trunc(step));
  const values: number[] = [];
  for (let i = 0; i < 12; i += 1) {
    const hour12 = i === 0 ? 12 : i;
    if (hour12 % stride === 0) values.push(hour12);
  }
  return values;
}

export function stepValue(
  from: number,
  step: number,
  max: number,
  isEnabled: (value: number) => boolean
): number | null {
  const span = max + 1;
  const stride = Math.abs(step) || 1;
  const dir = step >= 0 ? 1 : -1;
  for (let i = 1; i <= span; i += 1) {
    const candidate = (((from + dir * stride * i) % span) + span) % span;
    if (isEnabled(candidate)) return candidate;
  }
  return null;
}

export function pad2(value: number): string {
  return String(value).padStart(2, '0');
}
