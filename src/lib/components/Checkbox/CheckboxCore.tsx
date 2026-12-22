import type { ComponentPropsWithoutRef, Ref, ReactNode } from 'react';

import { css } from '@linaria/core';

import { checkMarkGlyph } from '../../utils/check-glyph';
import { choiceBase, choiceLabel } from '../../utils/choice-skin';

type CheckboxCoreProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  onNativeChange?: ComponentPropsWithoutRef<'input'>['onChange'];
  label?: ReactNode;
  className?: string;
  ref?: Ref<HTMLInputElement>;
} & Omit<ComponentPropsWithoutRef<'input'>, 'checked' | 'onChange' | 'type'>;

const checkboxSkin = css`
  border-radius: var(--haze-radius-sm);

  &:checked {
    background: var(--haze-color-primary);
    border-color: var(--haze-color-primary);
  }

  &:checked::after {
    content: '';
    position: absolute;
    top: 5px;
    left: 8px;
  }

  @media (forced-colors: active) {
    &:checked {
      background: Highlight;
      border-color: Highlight;

      &::after {
        border-color: HighlightText;
      }
    }

    &:disabled:checked {
      background: GrayText;
      border-color: GrayText;
    }
  }
`;

const checkboxLabel = css`
  user-select: none;
`;

export default function CheckboxCore({
  checked,
  onChange,
  onNativeChange,
  className,
  label,
  ref,
  ...rest
}: CheckboxCoreProps) {
  const input = (
    <input
      ref={ref}
      type='checkbox'
      data-slot='checkbox'
      x-class={[choiceBase, checkboxSkin, checkMarkGlyph, className]}
      checked={checked}
      onChange={(e) => {
        onChange(e.target.checked);
        onNativeChange?.(e);
      }}
      {...rest}
    />
  );

  if (label === undefined) {
    return input;
  }

  return (
    <label data-slot='label' x-class={[choiceLabel, checkboxLabel]}>
      {input}
      {label}
    </label>
  );
}

export type { CheckboxCoreProps };
