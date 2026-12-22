import type { ComponentPropsWithoutRef, Ref } from 'react';

import { css } from '@linaria/core';

import { choiceBase, choiceLabel } from '../../utils/choice-skin';

import { useRadioContext } from './RadioContext';

type RadioProps = {
  value: string;
  ref?: Ref<HTMLInputElement>;
} & Omit<
  ComponentPropsWithoutRef<'input'>,
  'type' | 'value' | 'name' | 'checked' | 'onChange'
>;

const radioSkin = css`
  border-radius: var(--haze-radius-full);

  &:checked {
    border-color: var(--haze-color-primary);
  }

  &:checked::after {
    content: '';
    position: absolute;
    top: 5px;
    inset-inline-start: 5px;
    width: 12px;
    height: 12px;
    border-radius: var(--haze-radius-full);
    background: var(--haze-color-primary);
  }

  @media (forced-colors: active) {
    &:checked::after {
      background: CanvasText;
    }

    &:disabled::after {
      background: GrayText;
    }
  }
`;

const radioLabel = css`
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
  color: var(--haze-color-text);
`;

export default function Radio({
  value,
  className,
  children,
  ref,
  ...rest
}: RadioProps & { children?: React.ReactNode }) {
  const ctx = useRadioContext();

  return (
    <label data-slot='label' x-class={[choiceLabel, radioLabel, className]}>
      <input
        ref={ref}
        type='radio'
        data-slot='radio'
        x-class={[choiceBase, radioSkin]}
        name={ctx?.name}
        value={value}
        checked={ctx ? ctx.value === value : undefined}
        onChange={() => ctx?.setValue(value)}
        {...rest}
      />
      {children}
    </label>
  );
}

export type { RadioProps };
