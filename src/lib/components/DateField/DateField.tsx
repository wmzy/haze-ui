import type { ComponentPropsWithoutRef, Ref } from 'react';
import type { ControlOrValue } from 'react-use-control';

import type { DateLabels, DatePlaceholder } from './DateFieldCore';

import { useControlledValue } from '../../utils/use-controlled-value';

import DateFieldCore from './DateFieldCore';

type DateFieldProps = {
  value?: ControlOrValue<string>;
  onChange?: (value: string) => void;
  locale?: string;
  disabled?: boolean;
  placeholder?: DatePlaceholder;
  labels?: DateLabels;
  className?: string;
  ref?: Ref<HTMLSpanElement>;
} & Omit<ComponentPropsWithoutRef<'div'>, 'onChange'>;

export default function DateField({
  value: valueControl,
  onChange,
  locale,
  disabled,
  placeholder,
  labels,
  className,
  ref,
  ...rest
}: DateFieldProps) {
  const [value, commit] = useControlledValue(valueControl, '', onChange);

  return (
    <DateFieldCore
      ref={ref}
      value={value}
      onChange={commit}
      locale={locale}
      disabled={disabled}
      placeholder={placeholder}
      labels={labels}
      className={className}
      {...rest}
    />
  );
}

export type { DateFieldProps };
