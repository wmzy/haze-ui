import type { ComponentPropsWithoutRef, Ref } from 'react';

import { css } from '@linaria/core';

import { pickerFieldInput } from '../../utils/field-skin';

type TimePickerCoreProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  ref?: Ref<HTMLInputElement>;
} & Omit<
  ComponentPropsWithoutRef<'input'>,
  'value' | 'onChange' | 'type' | 'placeholder'
>;

const input = css`
  width: 100%;

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  &::placeholder {
    color: var(--haze-color-text-muted);
  }
`;

export default function TimePickerCore({
  value,
  onChange,
  placeholder,
  className,
  ref,
  ...rest
}: TimePickerCoreProps) {
  return (
    <input
      ref={ref}
      data-slot='input'
      type="time"
      x-class={[pickerFieldInput, input, className]}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      {...rest}
    />
  );
}

export type { TimePickerCoreProps };
