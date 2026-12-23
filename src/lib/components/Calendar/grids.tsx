import type {
  Dispatch,
  KeyboardEvent as ReactKeyboardEvent,
  ReactNode,
  Ref,
  RefObject,
  SetStateAction,
} from 'react';

import type { ISOWeek } from '../../utils/date-math';
import type { HazeDateAdapter } from '../../dates/adapter';

import type {
  CalendarCellRender,
  CalendarClassNames,
  CalendarPickerMode,
} from './types';

import {
  formatDateOf,
  formatWeekValue,
  getISOWeek,
} from '../../utils/date-math';
import { focusRingVisible } from '../../utils/focus-ring';

import {
  cellContents,
  dayBtn,
  dayContent,
  dayInRange,
  dayOutside,
  daySelected,
  grid,
  quarterGrid,
  quickGrid,
  rowContents,
  weekday,
  weekNumber,
  weekNumberSelected,
} from './styles';

export type AdapterCalendarCell = {
  year: number;
  month: number;
  day: number;
  outside: boolean;
  gregorian: Date;
  iso: string;
};

function buildAdapterMonthCells(
  adapter: HazeDateAdapter,
  year: number,
  month: number,
  weekStart: number
): AdapterCalendarCell[] {
  const daysInMonth = adapter.getDaysInMonth(year, month);
  const firstDayOfWeek = adapter.toGregorian({ year, month, day: 1 }).getDay();
  const leadingDays = (firstDayOfWeek - weekStart + 7) % 7;
  const prev = adapter.addMonths({ year, month, day: 1 }, -1);
  const next = adapter.addMonths({ year, month, day: 1 }, 1);
  const prevMonthDays = adapter.getDaysInMonth(prev.year, prev.month);
  const cells: AdapterCalendarCell[] = [];
  const cell = (
    cellYear: number,
    cellMonth: number,
    day: number,
    outside: boolean
  ): AdapterCalendarCell => {
    const gregorian = adapter.toGregorian({
      year: cellYear,
      month: cellMonth,
      day,
    });
    return {
      year: cellYear,
      month: cellMonth,
      day,
      outside,
      gregorian,
      iso: formatDateOf(gregorian),
    };
  };

  for (let i = leadingDays - 1; i >= 0; i--) {
    cells.push(cell(prev.year, prev.month, prevMonthDays - i, true));
  }
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(cell(year, month, day, false));
  }
  const remaining = 7 - (cells.length % 7);
  if (remaining < 7) {
    for (let day = 1; day <= remaining; day++) {
      cells.push(cell(next.year, next.month, day, true));
    }
  }
  return cells;
}

export type MonthPaneView = {
  adapter: HazeDateAdapter;
  weekStart: number;
  showWeekColumn: boolean;
  weekdayLabels: string[];
  formatPeriodLabel: (year: number, month: number) => string;
  weekNumberLabel: string;
  weekMode: boolean;
  weekValue: ISOWeek | null;
  classNames?: CalendarClassNames;
  value: string;
  isRangeEndpoint: (dateStr: string) => boolean;
  isInRange: (dateStr: string) => boolean;
  cellRender?: CalendarCellRender;
  picker: CalendarPickerMode;
  isCellDisabled: (cell: AdapterCalendarCell) => boolean;
  pickModeValue: (next: string) => void;
  setValue: Dispatch<SetStateAction<string>>;
  onSelect?: (date: string) => void;
};

export function renderMonthPane(
  pane: { year: number; month: number },
  paneRef: RefObject<HTMLDivElement | null>,
  handleKeyDown: (event: ReactKeyboardEvent<HTMLDivElement>) => void,
  view: MonthPaneView
) {
  const {
    adapter,
    weekStart,
    showWeekColumn,
    weekdayLabels,
    formatPeriodLabel,
    weekNumberLabel,
    weekMode,
    weekValue,
    classNames,
    value,
    isRangeEndpoint,
    isInRange,
    cellRender,
    picker,
    isCellDisabled,
    pickModeValue,
    setValue,
    onSelect,
  } = view;
  const cells = buildAdapterMonthCells(adapter, pane.year, pane.month, weekStart);
  const weeks: AdapterCalendarCell[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }
  const paneLabel = formatPeriodLabel(pane.year, pane.month);

  return (
    <div
      ref={paneRef}
      data-slot='month'
      x-class={[grid, classNames?.month]}
      style={showWeekColumn ? { gridTemplateColumns: 'repeat(8, 1fr)' } : undefined}
      role='grid'
      aria-label={paneLabel}
      onKeyDown={handleKeyDown}
    >
      <div role='row' data-slot='weekday-row' x-class={[rowContents, classNames?.weekdayRow]}>
        {showWeekColumn && (
          <span role='columnheader' data-slot='week-number' x-class={[weekday, classNames?.weekNumber]}>
            {weekNumberLabel}
          </span>
        )}
        {weekdayLabels.map((label, i) => (
          <span key={i} role='columnheader' data-slot='weekday' x-class={[weekday, classNames?.weekday]}>
            {label}
          </span>
        ))}
      </div>
      {weeks.map((week, weekIndex) => {
        const first = week[0]!;
        const rowWeek = getISOWeek(
          first.gregorian.getFullYear(),
          first.gregorian.getMonth(),
          first.gregorian.getDate()
        );
        const rowSelected =
          weekMode &&
          weekValue?.year === rowWeek.year &&
          weekValue.week === rowWeek.week;
        return (
          <div role='row' key={weekIndex} x-class={[rowContents]}>
            {showWeekColumn && (
              <span
                role='gridcell'
                data-slot='week-number'
                x-class={[weekNumber, rowSelected && weekNumberSelected, classNames?.weekNumber]}
              >
                {rowWeek.week}
              </span>
            )}
            {week.map((c) => {
              const dateStr = c.iso;
              const endpoint = isRangeEndpoint(dateStr);
              const selected = weekMode
                ? rowSelected
                : dateStr === value || endpoint;
              const extra = cellRender?.(
                { year: c.year, month: c.month, day: c.day },
                picker
              );
              return (
                <span
                  role='gridcell'
                  key={dateStr}
                  aria-selected={selected || isInRange(dateStr)}
                  x-class={[cellContents]}
                >
                  <button
                    type='button'
                    data-slot='day'
                    data-haze-day={dateStr}
                    x-class={[
                      dayBtn,
                      focusRingVisible,
                      selected && daySelected,
                      !selected && isInRange(dateStr) && dayInRange,
                      c.outside && dayOutside,
                      classNames?.day,
                    ]}
                    disabled={isCellDisabled(c)}
                    onClick={() => {
                      if (weekMode) {
                        pickModeValue(
                          formatWeekValue(rowWeek.year, rowWeek.week)
                        );
                      } else {
                        setValue(dateStr);
                        onSelect?.(dateStr);
                      }
                    }}
                  >
                    {extra === undefined ? (
                      c.day
                    ) : (
                      <span x-class={[dayContent]}>
                        {c.day}
                        {extra}
                      </span>
                    )}
                  </button>
                </span>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

export type PeriodGridView = {
  selectMonthLabel: string;
  selectYearLabel: string;
  selectQuarterLabel: string;
  monthNames: (year: number) => string[];
  classNames?: CalendarClassNames;
  cellRender?: CalendarCellRender;
};

type PeriodCellData =
  | { 'data-haze-month': number }
  | { 'data-haze-year': number }
  | { 'data-haze-quarter': number };

type PeriodCellSpec = {
  cellKey: string | number;
  label: ReactNode;
  extra: ReactNode;
  active: boolean;
  dataSlot: string;
  dataAttrs: PeriodCellData;
  className?: string;
  disabled?: boolean;
  onPick: () => void;
};

function renderPeriodCell({
  cellKey,
  label,
  extra,
  active,
  dataSlot,
  dataAttrs,
  className,
  disabled,
  onPick,
}: PeriodCellSpec) {
  return (
    <span
      role='gridcell'
      key={cellKey}
      aria-selected={active}
      x-class={[cellContents]}
    >
      <button
        type='button'
        data-slot={dataSlot}
        {...dataAttrs}
        x-class={[dayBtn, focusRingVisible, active && daySelected, className]}
        disabled={disabled}
        onClick={onPick}
      >
        {extra === undefined ? (
          label
        ) : (
          <span x-class={[dayContent]}>
            {label}
            {extra}
          </span>
        )}
      </button>
    </span>
  );
}

function renderPeriodGrid(
  spec: {
    kind: 'month' | 'year';
    anchor: number;
    gridRef: Ref<HTMLDivElement>;
    onKeyDown: (event: ReactKeyboardEvent<HTMLDivElement>) => void;
    isActive: (value: number) => boolean;
    isDisabled?: (value: number) => boolean;
    onPick: (value: number) => void;
  },
  view: PeriodGridView
) {
  const {
    monthNames,
    classNames,
    cellRender,
    selectMonthLabel,
    selectYearLabel,
  } = view;
  const month = spec.kind === 'month';
  const monthLabels = month ? monthNames(spec.anchor) : [];
  const rowCount = month ? Math.ceil(monthLabels.length / 3) : 4;
  return (
    <div
      ref={spec.gridRef}
      data-slot={month ? 'month-grid' : 'year-grid'}
      x-class={[quickGrid, month ? classNames?.monthGrid : classNames?.yearGrid]}
      role='grid'
      aria-label={month ? selectMonthLabel : selectYearLabel}
      onKeyDown={spec.onKeyDown}
    >
      {Array.from({ length: rowCount }, (_, rowIndex) => (
        <div role='row' key={rowIndex} x-class={[rowContents]}>
          {[0, 1, 2].map((column) => {
            const index = rowIndex * 3 + column;
            if (month && index >= monthLabels.length) return null;
            const value = month ? index : spec.anchor + index;
            const active = spec.isActive(value);
            const extra = cellRender?.(
              month
                ? { year: spec.anchor, month: value, day: 1 }
                : { year: value, month: 0, day: 1 },
              spec.kind
            );
            const label = month ? monthLabels[value] : value;
            return renderPeriodCell({
              cellKey: value,
              label,
              extra,
              active,
              dataSlot: month ? 'month-cell' : 'year-cell',
              dataAttrs: month
                ? { 'data-haze-month': value }
                : { 'data-haze-year': value },
              className: month ? classNames?.monthCell : classNames?.yearCell,
              disabled: spec.isDisabled?.(value),
              onPick: () => spec.onPick(value),
            });
          })}
        </div>
      ))}
    </div>
  );
}

export function renderMonthGrid(
  spec: {
    year: number;
    gridRef: Ref<HTMLDivElement>;
    onKeyDown: (event: ReactKeyboardEvent<HTMLDivElement>) => void;
    isActive: (month: number) => boolean;
    isDisabled?: (month: number) => boolean;
    onPick: (month: number) => void;
  },
  view: PeriodGridView
) {
  return renderPeriodGrid(
    {
      kind: 'month',
      anchor: spec.year,
      gridRef: spec.gridRef,
      onKeyDown: spec.onKeyDown,
      isActive: spec.isActive,
      isDisabled: spec.isDisabled,
      onPick: spec.onPick,
    },
    view
  );
}

export function renderYearGrid(
  spec: {
    decadeStart: number;
    gridRef: Ref<HTMLDivElement>;
    onKeyDown: (event: ReactKeyboardEvent<HTMLDivElement>) => void;
    isActive: (year: number) => boolean;
    isDisabled?: (year: number) => boolean;
    onPick: (year: number) => void;
  },
  view: PeriodGridView
) {
  return renderPeriodGrid(
    {
      kind: 'year',
      anchor: spec.decadeStart,
      gridRef: spec.gridRef,
      onKeyDown: spec.onKeyDown,
      isActive: spec.isActive,
      isDisabled: spec.isDisabled,
      onPick: spec.onPick,
    },
    view
  );
}

export function renderQuarterGrid(
  spec: {
    year: number;
    gridRef: Ref<HTMLDivElement>;
    onKeyDown: (event: ReactKeyboardEvent<HTMLDivElement>) => void;
    isActive: (quarter: number) => boolean;
    isDisabled: (quarter: number) => boolean;
    onPick: (quarter: number) => void;
  },
  view: PeriodGridView
) {
  const { classNames, cellRender, selectQuarterLabel } = view;
  return (
    <div
      ref={spec.gridRef}
      data-slot='quarter-grid'
      x-class={[quarterGrid, classNames?.quarterGrid]}
      role='grid'
      aria-label={selectQuarterLabel}
      onKeyDown={spec.onKeyDown}
    >
      <div role='row' x-class={[rowContents]}>
        {[1, 2, 3, 4].map((quarter) => {
          const selected = spec.isActive(quarter);
          const extra = cellRender?.(
            { year: spec.year, month: quarter * 3 - 3, day: 1 },
            'quarter'
          );
          return renderPeriodCell({
            cellKey: quarter,
            label: `Q${quarter}`,
            extra,
            active: selected,
            dataSlot: 'quarter-cell',
            dataAttrs: { 'data-haze-quarter': quarter },
            className: classNames?.quarterCell,
            disabled: spec.isDisabled(quarter),
            onPick: () => spec.onPick(quarter),
          });
        })}
      </div>
    </div>
  );
}
