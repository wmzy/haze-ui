import type {
  ComponentPropsWithoutRef,
  ReactNode,
  Ref,
} from 'react';
import type { ControlOrValue } from 'react-use-control';

export type CalendarPickerMode = 'date' | 'week' | 'month' | 'quarter' | 'year';

export type CalendarCellRender = (
  date: { year: number; month: number; day: number },
  mode: CalendarPickerMode
) => ReactNode;

export type HeaderPanelView = 'days' | 'months' | 'years';

export type CalendarClassNames = {
  root?: string;
  header?: string;
  title?: string;
  prev?: string;
  next?: string;
  actions?: string;
  todayButton?: string;
  toolbar?: string;
  month?: string;
  weekdayRow?: string;
  weekday?: string;
  weekNumber?: string;
  day?: string;
  months?: string;
  monthPanel?: string;
  monthGrid?: string;
  monthCell?: string;
  quarterGrid?: string;
  quarterCell?: string;
  yearGrid?: string;
  yearCell?: string;
};

export type CalendarProps = {
  picker?: CalendarPickerMode;
  value?: ControlOrValue<string>;
  min?: string;
  max?: string;
  disabledDate?: (date: Date) => boolean;
  locale?: string;
  weekStartsOn?: 0 | 1;
  showWeekNumbers?: boolean;
  months?: 1 | 2;
  rangeStart?: string;
  rangeEnd?: string;
  onSelect?: (date: string) => void;
  cellRender?: CalendarCellRender;
  classNames?: CalendarClassNames;
  ref?: Ref<HTMLDivElement>;
} & Omit<ComponentPropsWithoutRef<'div'>, 'onSelect'>;
