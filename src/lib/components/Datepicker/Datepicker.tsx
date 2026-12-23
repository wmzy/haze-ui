import type { ComponentPropsWithoutRef, Ref } from 'react';
import type { ControlOrValue } from 'react-use-control';

import type { CalendarCellRender, CalendarPickerMode } from '../Calendar/Calendar';
import type { HazeDateAdapter } from '../../dates/adapter';

import type { DatepickerPreset } from './DatepickerCore';

import { useControl } from 'react-use-control';

import { useConfigDefaults } from '../ConfigProvider/useConfigDefaults';

import DatepickerCore from './DatepickerCore';

type DatepickerProps = {
  value?: ControlOrValue<string>;
  open?: ControlOrValue<boolean>;
  picker?: CalendarPickerMode;
  min?: string;
  max?: string;
  disabledDate?: (date: Date) => boolean;
  presets?: DatepickerPreset[];
  showTime?: boolean | { seconds?: boolean };
  format?: (date: Date) => string;
  parse?: (text: string) => Date | null;
  cellRender?: CalendarCellRender;
  locale?: string;
  weekStartsOn?: 0 | 1;
  adapter?: HazeDateAdapter;
  placeholder?: string;
  className?: string;
  ref?: Ref<HTMLInputElement>;
} & Omit<ComponentPropsWithoutRef<'div'>, 'onChange' | 'children'>;

export default function Datepicker({
  value: valueControl,
  open: openControl,
  picker,
  min,
  max,
  disabledDate,
  presets,
  showTime,
  format,
  parse,
  locale,
  weekStartsOn,
  adapter,
  cellRender,
  placeholder,
  className,
  ref,
  ...rest
}: DatepickerProps) {
  const [value, setValue] = useControl(valueControl, '');
  const [open, setOpen] = useControl(openControl, false);

  const config = useConfigDefaults('Datepicker');

  return (
    <DatepickerCore
      ref={ref}
      value={value}
      onChange={setValue}
      open={open}
      onOpenChange={setOpen}
      picker={picker ?? config.picker}
      min={min}
      max={max}
      disabledDate={disabledDate}
      presets={presets}
      showTime={showTime}
      format={format}
      parse={parse}
      locale={locale}
      weekStartsOn={weekStartsOn ?? config.weekStartsOn}
      adapter={adapter ?? config.adapter}
      cellRender={cellRender}
      placeholder={placeholder}
      className={className}
      {...rest}
    />
  );
}

export type { DatepickerProps };
