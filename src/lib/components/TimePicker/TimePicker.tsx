import type { ComponentPropsWithoutRef, Ref } from 'react';
import type { ControlOrValue } from 'react-use-control';

import type { TimeParts, TimePickerFormat } from '../../utils/time-math';

import { useControl } from 'react-use-control';

import { useControlledValue } from '../../utils/use-controlled-value';
import { useConfigDefaults } from '../ConfigProvider/useConfigDefaults';

import TimePickerCore from './TimePickerCore';
import TimePickerPanel from './TimePickerPanel';

type TimePickerProps = {
  value?: ControlOrValue<string>;
  open?: ControlOrValue<boolean>;
  onChange?: (value: string) => void;
  format?: TimePickerFormat;
  hourStep?: number;
  minuteStep?: number;
  secondStep?: number;
  use12Hours?: boolean;
  disabledTime?: (parts: TimeParts) => boolean;
  native?: boolean;
  placeholder?: string;
  className?: string;
  ref?: Ref<HTMLInputElement>;
} & Omit<
  ComponentPropsWithoutRef<'input'>,
  'value' | 'onChange' | 'type' | 'placeholder' | 'defaultValue'
>;

export default function TimePicker({
  value: valueControl,
  open: openControl,
  onChange,
  format,
  hourStep = 1,
  minuteStep = 1,
  secondStep = 1,
  use12Hours,
  disabledTime,
  native = false,
  placeholder,
  className,
  ref,
  ...rest
}: TimePickerProps) {
  const [value, commit] = useControlledValue(valueControl, '', onChange);
  const [open, setOpen] = useControl(openControl, false);

  const config = useConfigDefaults('TimePicker');
  const resolvedFormat = format ?? config.format ?? 'HH:mm';
  const resolvedUse12Hours = use12Hours ?? config.use12Hours ?? false;

  if (native) {
    return (
      <TimePickerCore
        ref={ref}
        value={value}
        onChange={commit}
        placeholder={placeholder}
        className={className}
        {...rest}
      />
    );
  }

  return (
    <TimePickerPanel
      ref={ref}
      value={value}
      onChange={commit}
      open={open}
      onOpenChange={setOpen}
      format={resolvedFormat}
      hourStep={hourStep}
      minuteStep={minuteStep}
      secondStep={secondStep}
      use12Hours={resolvedUse12Hours}
      disabledTime={disabledTime}
      placeholder={placeholder}
      className={className}
      {...rest}
    />
  );
}

export type { TimePickerProps };
