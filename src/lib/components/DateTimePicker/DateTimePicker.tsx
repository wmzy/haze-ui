import type { ControlOrValue } from 'react-use-control';

import type { HazeDateAdapter } from '../../dates/adapter';

import type { DatepickerPreset } from '../Datepicker/DatepickerCore';
import type { CalendarCellRender } from '../Calendar/Calendar';
import type { ComponentPropsWithoutRef, Ref } from 'react';

import Datepicker from '../Datepicker/Datepicker';

type DateTimePickerProps = {
  value?: ControlOrValue<string>;
  open?: ControlOrValue<boolean>;
  min?: string;
  max?: string;
  disabledDate?: (date: Date) => boolean;
  presets?: DatepickerPreset[];
  showSeconds?: boolean;
  locale?: string;
  weekStartsOn?: 0 | 1;
  cellRender?: CalendarCellRender;
  adapter?: HazeDateAdapter;
  placeholder?: string;
  className?: string;
  ref?: Ref<HTMLInputElement>;
} & Omit<ComponentPropsWithoutRef<'div'>, 'onChange' | 'children'>;

export default function DateTimePicker({
  value: valueControl,
  open: openControl,
  min,
  max,
  disabledDate,
  presets,
  showSeconds = false,
  locale,
  weekStartsOn,
  cellRender,
  adapter,
  placeholder,
  className,
  ref,
  ...rest
}: DateTimePickerProps) {
  return (
    <Datepicker
      ref={ref}
      value={valueControl}
      open={openControl}
      picker='date'
      min={min}
      max={max}
      disabledDate={disabledDate}
      presets={presets}
      showTime={showSeconds ? { seconds: true } : true}
      locale={locale}
      weekStartsOn={weekStartsOn}
      cellRender={cellRender}
      adapter={adapter}
      placeholder={placeholder}
      className={className}
      {...rest}
      data-slot='datetime-picker'
    />
  );
}

export type { DateTimePickerProps };
