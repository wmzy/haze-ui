import type { ComponentPropsWithoutRef, Ref } from 'react';
import type { ControlOrValue } from 'react-use-control';

import type { TimePickerFormat } from '../../utils/time-math';
import type { TimeLabels, TimePlaceholder } from './TimeFieldCore';

import { useControlledValue } from '../../utils/use-controlled-value';

import TimeFieldCore from './TimeFieldCore';

type TimeFieldProps = {
  value?: ControlOrValue<string>;
  onChange?: (value: string) => void;
  format?: TimePickerFormat;
  use12Hours?: boolean;
  disabled?: boolean;
  placeholder?: TimePlaceholder;
  labels?: TimeLabels;
  className?: string;
  ref?: Ref<HTMLSpanElement>;
} & Omit<ComponentPropsWithoutRef<'div'>, 'onChange'>;

export default function TimeField({
  value: valueControl,
  onChange,
  format,
  use12Hours,
  disabled,
  placeholder,
  labels,
  className,
  ref,
  ...rest
}: TimeFieldProps) {
  const [value, commit] = useControlledValue(valueControl, '', onChange);

  return (
    <TimeFieldCore
      ref={ref}
      value={value}
      onChange={commit}
      format={format}
      use12Hours={use12Hours}
      disabled={disabled}
      placeholder={placeholder}
      labels={labels}
      className={className}
      {...rest}
    />
  );
}

export type { TimeFieldProps };
