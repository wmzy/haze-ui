import type {
  KeyboardEvent as ReactKeyboardEvent,
  ReactNode,
  RefObject,
} from 'react';

import type { CalendarProps, HeaderPanelView } from './types';

import type { MonthPaneView, PeriodGridView } from './grids';

import { useControl } from 'react-use-control';
import { useEffect, useMemo, useRef, useState } from 'react';

import {
  addMonths,
  formatDate,
  formatMonthValue,
  formatQuarterValue,
  formatYearValue,
  getDaysInMonth,
  getWeekdayLabels,
  parseCivilDate,
  parseMonthValue,
  parseQuarterValue,
  parseWeekValue,
  parseYearValue,
  resolveWeekStart,
  weekStartDate,
} from '../../utils/date-math';
import { focusRingVisible } from '../../utils/focus-ring';
import { dayButtons, useGridRoving } from '../../utils/grid-roving';
import { useMergedRefs } from '../../utils/refs';
import { useStrings } from '../LocaleProvider';

import { renderMonthGrid, renderMonthPane, renderQuarterGrid, renderYearGrid } from './grids';
import {
  calendarWrapper,
  header,
  headerBtn,
  headerTitle,
  headerTitles,
  headerTrailing,
  monthPanel,
  monthPanels,
  paneHeader,
  quickSelect,
  quickToolbar,
  titleBtn,
} from './styles';

export type {
  CalendarCellRender,
  CalendarClassNames,
  CalendarPickerMode,
  CalendarProps,
} from './types';

function decadeStart(year: number): number {
  return Math.floor(year / 10) * 10;
}

function useGridKeyboard(
  gridRef: RefObject<HTMLDivElement | null>,
  view: { year: number; month: number },
  setView: (next: { year: number; month: number }) => void,
  pendingFocusRef: RefObject<string | null>
) {
  return useGridRoving(gridRef, 7, (delta, current, buttons) => {
    const next = addMonths(view.year, view.month, delta);
    const focusedDate =
      current < 0
        ? null
        : parseCivilDate(buttons[current]!.dataset.hazeDay ?? '');
    const day = Math.min(
      focusedDate?.getDate() ?? 1,
      getDaysInMonth(next.year, next.month)
    );
    setView(next);
    pendingFocusRef.current = formatDate(next.year, next.month, day);
  });
}

function useSelectorGridKeyboard(
  gridRef: RefObject<HTMLDivElement | null>,
  columns: number,
  step: (delta: number) => void,
  pendingCellIndexRef: RefObject<number | null>
) {
  return useGridRoving(gridRef, columns, (delta, current) => {
    pendingCellIndexRef.current = current < 0 ? 0 : current;
    step(delta);
  });
}

export default function Calendar({
  picker = 'date',
  value: valueControl,
  min,
  max,
  disabledDate,
  locale,
  weekStartsOn,
  showWeekNumbers = false,
  months = 1,
  rangeStart,
  rangeEnd,
  onSelect,
  cellRender,
  classNames,
  className,
  ref,
  ...rest
}: CalendarProps) {
  const [value, setValue] = useControl(valueControl, '');
  const strings = useStrings('calendar');
  const gridRef = useRef<HTMLDivElement>(null);
  const secondGridRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const setRootRef = useMergedRefs(rootRef, ref);
  const pendingFocusRef = useRef<string | null>(null);
  const pendingQuickCellRef = useRef<number | null>(null);
  const pendingModeCellRef = useRef<number | null>(null);
  const modeGridRef = useRef<HTMLDivElement>(null);
  const monthTitleRef = useRef<HTMLButtonElement>(null);
  const yearTitleRef = useRef<HTMLButtonElement>(null);
  const quickGridRef = useRef<HTMLDivElement>(null);
  const [panelView, setPanelView] = useControl<HeaderPanelView>(
    undefined,
    'days'
  );
  const [quickYear, setQuickYear] = useState(0);
  const [yearsAnchor, setYearsAnchor] = useState(0);
  const yearsReturnRef = useRef<'days' | 'months'>('days');
  const [modeYearsOpen, setModeYearsOpen] = useControl<boolean>(
    undefined,
    false
  );
  const [modeYearsAnchor, setModeYearsAnchor] = useState(0);

  const weekMode = picker === 'week';
  const weekValue = weekMode ? parseWeekValue(value) : null;

  const modeValue =
    picker === 'month'
      ? parseMonthValue(value)
      : picker === 'quarter'
        ? parseQuarterValue(value)
        : picker === 'year'
          ? parseYearValue(value)
          : null;
  const initial =
    picker === 'date'
      ? (value && parseCivilDate(value)) ||
        (rangeStart && parseCivilDate(rangeStart)) ||
        new Date()
      : weekMode
        ? (weekStartDate(value) ?? new Date())
        : modeValue
          ? new Date(modeValue.year, 0, 1)
          : new Date();
  const [viewYear, setViewYear] = useState(initial.getFullYear());
  const [viewMonth, setViewMonth] = useState(initial.getMonth());

  const weekStart = useMemo(
    () => (weekMode ? 1 : resolveWeekStart(locale, weekStartsOn)),
    [weekMode, locale, weekStartsOn]
  );
  const weekdayLabels = useMemo(
    () => getWeekdayLabels(locale, weekStart),
    [locale, weekStart]
  );
  const showWeekColumn = showWeekNumbers || weekMode;

  const localeTag = locale ?? 'default';
  const { titleFormatter, monthTitleFormatter, monthNames } = useMemo(() => {
    const monthNameFormatter = new Intl.DateTimeFormat(localeTag, {
      month: 'short',
    });
    return {
      titleFormatter: new Intl.DateTimeFormat(localeTag, {
        month: 'long',
        year: 'numeric',
      }),
      monthTitleFormatter: new Intl.DateTimeFormat(localeTag, {
        month: 'long',
      }),
      monthNames: Array.from({ length: 12 }, (_, month) =>
        monthNameFormatter.format(new Date(2026, month, 15))
      ),
    };
  }, [localeTag]);
  const yearTitleFirst = useMemo(() => {
    const titleParts = titleFormatter.formatToParts(
      new Date(viewYear, viewMonth, 15)
    );
    return (
      titleParts.findIndex((part) => part.type === 'year') <
      titleParts.findIndex((part) => part.type === 'month')
    );
  }, [titleFormatter, viewYear, viewMonth]);

  const setView = (next: { year: number; month: number }) => {
    setViewYear(next.year);
    setViewMonth(next.month);
  };

  useEffect(() => {
    if (panelView !== 'days') return;
    const target = pendingFocusRef.current;
    if (!target) return;
    pendingFocusRef.current = null;
    rootRef.current
      ?.querySelector<HTMLButtonElement>(`[data-haze-day="${target}"]`)
      ?.focus();
  }, [viewYear, viewMonth, panelView]);

  useEffect(() => {
    if (panelView === 'days' && !modeYearsOpen) return;
    const index = pendingQuickCellRef.current;
    pendingQuickCellRef.current = null;
    const buttons = dayButtons(quickGridRef.current);
    if (buttons.length === 0) return;
    (buttons[index ?? 0] ?? buttons[0])!.focus();
  }, [panelView, quickYear, yearsAnchor, modeYearsOpen, modeYearsAnchor]);

  useEffect(() => {
    if (picker === 'date' || picker === 'week') return;
    if (modeYearsOpen) return;
    const index = pendingModeCellRef.current;
    pendingModeCellRef.current = null;
    if (index === null) return;
    const buttons = dayButtons(modeGridRef.current);
    (buttons[index] ?? buttons[0])?.focus();
  }, [picker, viewYear, modeYearsOpen]);

  const openMonthsView = () => {
    pendingQuickCellRef.current = viewMonth;
    setQuickYear(viewYear);
    setPanelView('months');
  };

  const closeMonthsView = () => {
    setPanelView('days');
    monthTitleRef.current?.focus();
  };

  const chooseMonth = (month: number) => {
    setPanelView('days');
    setView({ year: quickYear, month });
    pendingFocusRef.current = formatDate(quickYear, month, 1);
  };

  const yearsDecadeStart = decadeStart(yearsAnchor);

  const openYearsFromHeader = () => {
    yearsReturnRef.current = 'days';
    pendingQuickCellRef.current = viewYear - decadeStart(viewYear);
    setYearsAnchor(viewYear);
    setPanelView('years');
  };

  const openYearsFromMonths = () => {
    yearsReturnRef.current = 'months';
    pendingQuickCellRef.current = quickYear - decadeStart(quickYear);
    setYearsAnchor(quickYear);
    setPanelView('years');
  };

  const closeYearsView = () => {
    if (yearsReturnRef.current === 'months') {
      setPanelView('months');
      pendingQuickCellRef.current = viewMonth;
    } else {
      setPanelView('days');
      yearTitleRef.current?.focus();
    }
  };

  const chooseYear = (year: number) => {
    if (yearsReturnRef.current === 'months') {
      setQuickYear(year);
      setPanelView('months');
      pendingQuickCellRef.current = viewMonth;
    } else {
      setPanelView('days');
      setViewYear(year);
      pendingFocusRef.current = formatDate(year, viewMonth, 1);
    }
  };

  const modeYearsDecadeStart = decadeStart(modeYearsAnchor);

  const modeValueCellIndex = () =>
    picker === 'month'
      ? (parseMonthValue(value)?.month ?? 0)
      : (parseQuarterValue(value)?.quarter ?? 1) - 1;

  const openModeYears = () => {
    pendingQuickCellRef.current = viewYear - decadeStart(viewYear);
    setModeYearsAnchor(viewYear);
    setModeYearsOpen(true);
  };

  const closeModeYears = () => {
    pendingModeCellRef.current = modeValueCellIndex();
    setModeYearsOpen(false);
  };

  const chooseModeYear = (year: number) => {
    pendingModeCellRef.current = modeValueCellIndex();
    setViewYear(year);
    setModeYearsOpen(false);
  };

  const secondPane = addMonths(viewYear, viewMonth, months - 1);
  const handleGridKeyDown = useGridKeyboard(
    gridRef,
    { year: viewYear, month: viewMonth },
    setView,
    pendingFocusRef
  );
  const handleSecondGridKeyDown = useGridKeyboard(
    secondGridRef,
    secondPane,
    setView,
    pendingFocusRef
  );

  const handleQuickGridKeyDown = useSelectorGridKeyboard(
    quickGridRef,
    3,
    (delta) => setQuickYear((year) => year + delta),
    pendingQuickCellRef
  );

  const handleYearsGridKeyDown = useSelectorGridKeyboard(
    quickGridRef,
    3,
    (delta) => setYearsAnchor((year) => year + delta * 10),
    pendingQuickCellRef
  );

  const handleModeYearsGridKeyDown = useSelectorGridKeyboard(
    quickGridRef,
    3,
    (delta) => setModeYearsAnchor((year) => year + delta * 10),
    pendingQuickCellRef
  );

  const modeColumns = picker === 'quarter' ? 4 : 3;
  const stepModePeriod = (delta: number) =>
    setViewYear((year) => year + delta * (picker === 'year' ? 10 : 1));
  const handleModeGridKeyDown = useSelectorGridKeyboard(
    modeGridRef,
    modeColumns,
    stepModePeriod,
    pendingModeCellRef
  );

  const goPrevMonth = () => setView(addMonths(viewYear, viewMonth, -1));

  const goNextMonth = () => setView(addMonths(viewYear, viewMonth, 1));

  const goToday = () => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
  };

  const periodDisabled = (
    firstDay: string,
    lastDay: string,
    representative: Date
  ) => {
    if (min && lastDay < min) return true;
    if (max && firstDay > max) return true;
    return disabledDate?.(representative) ?? false;
  };

  const isCellDisabled = (year: number, month: number, day: number) => {
    const dateStr = formatDate(year, month, day);
    return periodDisabled(dateStr, dateStr, new Date(year, month, day));
  };

  const isMonthCellDisabled = (year: number, month: number) =>
    periodDisabled(
      formatDate(year, month, 1),
      formatDate(year, month, getDaysInMonth(year, month)),
      new Date(year, month, 1)
    );

  const isQuarterCellDisabled = (year: number, quarter: number) => {
    const firstMonth = quarter * 3 - 3;
    const lastMonth = quarter * 3 - 1;
    return periodDisabled(
      formatDate(year, firstMonth, 1),
      formatDate(year, lastMonth, getDaysInMonth(year, lastMonth)),
      new Date(year, firstMonth, 1)
    );
  };

  const isYearCellDisabled = (year: number) =>
    periodDisabled(
      formatDate(year, 0, 1),
      formatDate(year, 11, 31),
      new Date(year, 0, 1)
    );

  const pickModeValue = (next: string) => {
    setValue(next);
    onSelect?.(next);
  };

  const rangeStartSet = rangeStart !== undefined && rangeStart !== '';
  const rangeEndSet = rangeEnd !== undefined && rangeEnd !== '';
  const isRangeEndpoint = (dateStr: string) =>
    (rangeStartSet && dateStr === rangeStart) ||
    (rangeEndSet && dateStr === rangeEnd);
  const isInRange = (dateStr: string) =>
    rangeStartSet &&
    rangeEndSet &&
    dateStr > rangeStart &&
    dateStr < rangeEnd;

  const monthTitle = (
    <button
      ref={monthTitleRef}
      data-slot='title'
      type='button'
      x-class={[titleBtn, focusRingVisible, headerTitle, classNames?.title]}
      aria-haspopup='grid'
      aria-expanded={panelView === 'months'}
      onClick={panelView === 'months' ? closeMonthsView : openMonthsView}
    >
      {monthTitleFormatter.format(new Date(viewYear, viewMonth))}
    </button>
  );
  const yearTitle = (
    <button
      ref={yearTitleRef}
      data-slot='title'
      type='button'
      x-class={[titleBtn, focusRingVisible, headerTitle, classNames?.title]}
      aria-haspopup='grid'
      aria-expanded={panelView === 'years'}
      onClick={panelView === 'years' ? closeYearsView : openYearsFromHeader}
    >
      {viewYear}
    </button>
  );

  const paneView: MonthPaneView = {
    weekStart,
    showWeekColumn,
    weekdayLabels,
    titleFormatter,
    weekNumberLabel: strings.weekNumber,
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
  };

  const periodView: PeriodGridView = {
    selectMonthLabel: strings.selectMonth,
    selectYearLabel: strings.selectYear,
    selectQuarterLabel: strings.selectQuarter,
    monthNames,
    classNames,
    cellRender,
  };

  const renderStepButton = (
    slot: 'prev' | 'next',
    onClick: () => void,
    label: string
  ) => (
    <button
      data-slot={slot}
      type='button'
      x-class={[
        headerBtn,
        focusRingVisible,
        slot === 'prev' ? classNames?.prev : classNames?.next,
      ]}
      onClick={onClick}
      aria-label={label}
    >
      {slot === 'prev' ? '‹' : '›'}
    </button>
  );

  const renderDecadeTitle = (start: number) => (
    <span data-slot='title' x-class={[headerTitle, classNames?.title]}>
      {start} – {start + 11}
    </span>
  );

  const renderDrillToolbar = (props: {
    prevLabel: string;
    onPrev: () => void;
    title: ReactNode;
    nextLabel: string;
    onNext: () => void;
  }) => (
    <div data-slot='toolbar' x-class={[quickToolbar, classNames?.toolbar]}>
      {renderStepButton('prev', props.onPrev, props.prevLabel)}
      {props.title}
      {renderStepButton('next', props.onNext, props.nextLabel)}
    </div>
  );

  const yearsDrillView =
    panelView === 'years' ? (
      <div x-class={[quickSelect]} onKeyDown={onQuickKeyDown}>
        {renderDrillToolbar({
          prevLabel: strings.previousDecade,
          onPrev: () => setYearsAnchor((year) => year - 10),
          title: renderDecadeTitle(yearsDecadeStart),
          nextLabel: strings.nextDecade,
          onNext: () => setYearsAnchor((year) => year + 10),
        })}
        {renderYearGrid(
          {
            decadeStart: yearsDecadeStart,
            gridRef: quickGridRef,
            onKeyDown: handleYearsGridKeyDown,
            isActive: (year) => year === viewYear,
            isDisabled: isYearCellDisabled,
            onPick: chooseYear,
          },
          periodView
        )}
      </div>
    ) : null;

  const monthsDrillView =
    panelView === 'months' ? (
      <div x-class={[quickSelect]} onKeyDown={onQuickKeyDown}>
        {renderDrillToolbar({
          prevLabel: strings.previousYear,
          onPrev: () => setQuickYear((year) => year - 1),
          title: (
            <button
              data-slot='title'
              type='button'
              x-class={[titleBtn, focusRingVisible, headerTitle, classNames?.title]}
              aria-haspopup='grid'
              onClick={openYearsFromMonths}
            >
              {quickYear}
            </button>
          ),
          nextLabel: strings.nextYear,
          onNext: () => setQuickYear((year) => year + 1),
        })}
        {renderMonthGrid(
          {
            year: quickYear,
            gridRef: quickGridRef,
            onKeyDown: handleQuickGridKeyDown,
            isActive: (month) => quickYear === viewYear && month === viewMonth,
            onPick: chooseMonth,
          },
          periodView
        )}
      </div>
    ) : null;

  function onQuickKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.preventDefault();
      if (panelView === 'years') {
        closeYearsView();
      } else {
        closeMonthsView();
      }
    }
  }

  if (picker !== 'date' && picker !== 'week') {
    const drilled = modeYearsOpen && picker !== 'year';
    const previousLabel =
      drilled || picker === 'year'
        ? strings.previousDecade
        : strings.previousYear;
    const nextLabel =
      drilled || picker === 'year'
        ? strings.nextDecade
        : strings.nextYear;

    const modeGrid = drilled ? (
      <div
        x-class={[quickSelect]}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.preventDefault();
            closeModeYears();
          }
        }}
      >
        {renderYearGrid(
          {
            decadeStart: modeYearsDecadeStart,
            gridRef: quickGridRef,
            onKeyDown: handleModeYearsGridKeyDown,
            isActive: (year) => year === viewYear,
            isDisabled: isYearCellDisabled,
            onPick: chooseModeYear,
          },
          periodView
        )}
      </div>
    ) : picker === 'month' ? (
      renderMonthGrid(
        {
          year: viewYear,
          gridRef: modeGridRef,
          onKeyDown: handleModeGridKeyDown,
          isActive: (month) => value === formatMonthValue(viewYear, month),
          isDisabled: (month) => isMonthCellDisabled(viewYear, month),
          onPick: (month) => pickModeValue(formatMonthValue(viewYear, month)),
        },
        periodView
      )
    ) : picker === 'quarter' ? (
      renderQuarterGrid(
        {
          year: viewYear,
          gridRef: modeGridRef,
          onKeyDown: handleModeGridKeyDown,
          isActive: (quarter) => value === formatQuarterValue(viewYear, quarter),
          isDisabled: (quarter) => isQuarterCellDisabled(viewYear, quarter),
          onPick: (quarter) => pickModeValue(formatQuarterValue(viewYear, quarter)),
        },
        periodView
      )
    ) : (
      renderYearGrid(
        {
          decadeStart: decadeStart(viewYear),
          gridRef: modeGridRef,
          onKeyDown: handleModeGridKeyDown,
          isActive: (year) => value === formatYearValue(year),
          isDisabled: isYearCellDisabled,
          onPick: (year) => pickModeValue(formatYearValue(year)),
        },
        periodView
      )
    );

    return (
      <div ref={setRootRef} data-slot='calendar' x-class={[calendarWrapper, className, classNames?.root]} {...rest}>
        <div data-slot='header' x-class={[header, classNames?.header]}>
          {renderStepButton(
            'prev',
            () =>
              drilled
                ? setModeYearsAnchor((year) => year - 10)
                : stepModePeriod(-1),
            previousLabel
          )}
          {drilled ? (
            renderDecadeTitle(modeYearsDecadeStart)
          ) : picker === 'year' ? (
            renderDecadeTitle(decadeStart(viewYear))
          ) : (
            <button
              ref={yearTitleRef}
              data-slot='title'
              type='button'
              x-class={[titleBtn, focusRingVisible, headerTitle, classNames?.title]}
              aria-haspopup='grid'
              aria-expanded={modeYearsOpen}
              onClick={modeYearsOpen ? closeModeYears : openModeYears}
            >
              {viewYear}
            </button>
          )}
          <span data-slot='actions' x-class={[headerTrailing, classNames?.actions]}>
            <button
              data-slot='today-button'
              type='button'
              x-class={[headerBtn, focusRingVisible, classNames?.todayButton]}
              onClick={() => {
                if (drilled) setModeYearsOpen(false);
                goToday();
              }}
            >
              {strings.today}
            </button>
            {renderStepButton(
              'next',
              () =>
                drilled
                  ? setModeYearsAnchor((year) => year + 10)
                  : stepModePeriod(1),
              nextLabel
            )}
          </span>
        </div>
        {modeGrid}
      </div>
    );
  }

  return (
    <div ref={setRootRef} data-slot='calendar' x-class={[calendarWrapper, className, classNames?.root]} {...rest}>
      <div data-slot='header' x-class={[header, classNames?.header]}>
        {renderStepButton('prev', goPrevMonth, strings.previousMonth)}
        <span x-class={[headerTitles]}>
          {yearTitleFirst ? (
            <>
              {yearTitle}
              {monthTitle}
            </>
          ) : (
            <>
              {monthTitle}
              {yearTitle}
            </>
          )}
        </span>
        <span data-slot='actions' x-class={[headerTrailing, classNames?.actions]}>
          <button
            data-slot='today-button'
            type='button'
            x-class={[headerBtn, focusRingVisible, classNames?.todayButton]}
            onClick={goToday}
          >
            {strings.today}
          </button>
          {renderStepButton('next', goNextMonth, strings.nextMonth)}
        </span>
      </div>
      {panelView !== 'days'
        ? (yearsDrillView ?? monthsDrillView)
        : months === 2
          ? (
              <div data-slot='months' x-class={[monthPanels, classNames?.months]}>
                <div data-slot='month-panel' x-class={[monthPanel, classNames?.monthPanel]}>
                  {renderMonthPane(
                    { year: viewYear, month: viewMonth },
                    gridRef,
                    handleGridKeyDown,
                    paneView
                  )}
                </div>
                <div data-slot='month-panel' x-class={[monthPanel, classNames?.monthPanel]}>
                  <div data-slot='header' x-class={[paneHeader, classNames?.header]}>
                    <span data-slot='title' x-class={[headerTitle, classNames?.title]}>
                      {titleFormatter.format(
                        new Date(secondPane.year, secondPane.month)
                      )}
                    </span>
                  </div>
                  {renderMonthPane(
                    secondPane,
                    secondGridRef,
                    handleSecondGridKeyDown,
                    paneView
                  )}
                </div>
              </div>
            )
          : renderMonthPane(
              { year: viewYear, month: viewMonth },
              gridRef,
              handleGridKeyDown,
              paneView
            )}
    </div>
  );
}
