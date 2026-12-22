import type { ComponentPropsWithoutRef, CSSProperties, Ref } from 'react';

import { truncate } from '../../utils/truncate';

import {
  heatmapBase,
  heatmapCell,
  heatmapCellEmpty,
  heatmapMonth,
  heatmapWeekday,
} from './heatmap-styles';

type HeatmapDatum = { date: string; value: number };

type HeatmapClassNames = {
  root?: string;
  month?: string;
  weekday?: string;
  cell?: string;
};

type HeatmapProps = {
  data?: HeatmapDatum[] | Record<string, number>;
  levels?: number;
  startDate?: string;
  endDate?: string;
  getLabel?: (datum: { date: string; value: number }) => string;
  getMonthLabel?: (month: number, year: number) => string;
  getWeekdayLabel?: (weekday: number) => string;
  summary?: string;
  classNames?: HeatmapClassNames;
  className?: string;
  ref?: Ref<HTMLDivElement>;
} & Omit<ComponentPropsWithoutRef<'div'>, 'children'>;

const DAY_MS = 86_400_000;

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
] as const;
const WEEKDAY_NAMES = [
  'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat',
] as const;

function toUtcMs(date: string): number {
  return Date.parse(`${date}T00:00:00Z`);
}

function toDateString(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

function toValueMap(data: HeatmapProps['data']): Map<string, number> {
  const values = new Map<string, number>();
  if (Array.isArray(data)) {
    for (const datum of data) values.set(datum.date, datum.value);
  } else if (data) {
    for (const [date, value] of Object.entries(data)) values.set(date, value);
  }
  return values;
}

type MonthSpan = { key: string; label: string; start: number; span: number };

type Cell = {
  date: string;
  level: number;
  mix: number;
  label: string;
  week: number;
  weekday: number;
};

export default function Heatmap({
  data,
  levels: levelsProp = 4,
  startDate,
  endDate,
  getLabel,
  getMonthLabel,
  getWeekdayLabel,
  summary = 'Activity heatmap',
  classNames,
  className,
  style,
  ref,
  ...rest
}: HeatmapProps) {
  const levels = Math.max(1, Math.floor(levelsProp));
  const values = toValueMap(data);

  let firstMs = Number.POSITIVE_INFINITY;
  let lastMs = Number.NEGATIVE_INFINITY;
  for (const date of values.keys()) {
    const ms = toUtcMs(date);
    if (Number.isNaN(ms)) continue;
    firstMs = Math.min(firstMs, ms);
    lastMs = Math.max(lastMs, ms);
  }
  const hasData = Number.isFinite(lastMs);

  const explicitEnd = endDate === undefined ? Number.NaN : toUtcMs(endDate);
  const explicitStart = startDate === undefined ? Number.NaN : toUtcMs(startDate);
  const endMs = !Number.isNaN(explicitEnd) ? explicitEnd : hasData ? lastMs : Number.NaN;
  const startMs = !Number.isNaN(explicitStart)
    ? explicitStart
    : hasData
      ? firstMs
      : endMs;

  const hasRange = !Number.isNaN(startMs) && !Number.isNaN(endMs);
  const gridStart = hasRange
    ? startMs - new Date(startMs).getUTCDay() * DAY_MS
    : 0;
  const gridEnd = hasRange
    ? endMs + (6 - new Date(endMs).getUTCDay()) * DAY_MS
    : 0;
  const weeks =
    hasRange && gridStart <= gridEnd
      ? Math.floor((gridEnd - gridStart) / DAY_MS / 7) + 1
      : 0;

  let maxValue = 0;
  for (const value of values.values()) {
    if (value > maxValue) maxValue = value;
  }

  const cells: Cell[] = [];
  for (let week = 0; week < weeks; week += 1) {
    for (let weekday = 0; weekday < 7; weekday += 1) {
      const date = toDateString(gridStart + (week * 7 + weekday) * DAY_MS);
      const value = values.get(date) ?? 0;
      const level =
        value <= 0 || maxValue <= 0
          ? 0
          : Math.min(
              levels,
              Math.max(1, Math.ceil((value / maxValue) * levels))
            );
      const label = getLabel
        ? getLabel({ date, value })
        : `${value === 0 ? 'No activity' : `${value} ${value === 1 ? 'activity' : 'activities'}`} on ${date}`;
      cells.push({
        date,
        level,
        mix: Math.round((level / levels) * 100),
        label,
        week,
        weekday,
      });
    }
  }

  const monthSpans: MonthSpan[] = [];
  for (let week = 0; week < weeks; week += 1) {
    const saturday = new Date(gridStart + (week * 7 + 6) * DAY_MS);
    const month = saturday.getUTCMonth();
    const year = saturday.getUTCFullYear();
    const key = `${year}-${month}`;
    const previous = monthSpans[monthSpans.length - 1];
    if (previous?.key === key) {
      previous.span += 1;
    } else {
      monthSpans.push({
        key,
        label:
          getMonthLabel?.(month, year) ?? MONTH_NAMES[month] ?? '',
        start: week,
        span: 1,
      });
    }
  }

  const weekdayLabels = WEEKDAY_NAMES.map(
    (name, weekday) => getWeekdayLabel?.(weekday) ?? name
  );

  return (
    <div
      ref={ref}
      role='img'
      aria-label={summary}
      data-slot='heatmap'
      x-class={[heatmapBase, className, classNames?.root]}
      style={{
        gridTemplateColumns: `auto repeat(${weeks}, var(--haze-space-4))`,
        ...style,
      }}
      {...rest}
    >
      {monthSpans.map((span) => (
        <span
          key={span.key}
          data-slot='month'
          x-class={[truncate, heatmapMonth, classNames?.month]}
          style={{ gridColumn: `${span.start + 2} / span ${span.span}` }}
        >
          {span.label}
        </span>
      ))}
      {weekdayLabels.map((label, weekday) => (
        <span
          key={weekday}
          data-slot='weekday'
          x-class={[heatmapWeekday, classNames?.weekday]}
          style={{ gridRow: weekday + 2, gridColumn: 1 }}
        >
          {label}
        </span>
      ))}
      {cells.map((cell) => (
        <div
          key={cell.date}
          data-slot='cell'
          data-level={cell.level}
          data-date={cell.date}
          title={cell.label}
          x-class={[
            heatmapCell,
            cell.level === 0 && heatmapCellEmpty,
            classNames?.cell,
          ]}
          style={
            {
              gridRow: cell.weekday + 2,
              gridColumn: cell.week + 2,
              '--haze-heatmap-mix': `${cell.mix}%`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

export type { HeatmapProps, HeatmapClassNames, HeatmapDatum };
