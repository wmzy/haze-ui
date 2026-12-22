import type { ComponentPropsWithoutRef, Ref } from 'react';

import { css } from '@linaria/core';

import { focusRingVisible } from '../../utils/focus-ring';

import { trackSizes, thumbSizes, thumbCheckedSizes } from './switch-styles';

type SwitchCoreProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  onNativeClick?: ComponentPropsWithoutRef<'button'>['onClick'];
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  ref?: Ref<HTMLButtonElement>;
} & Omit<ComponentPropsWithoutRef<'button'>, 'type' | 'checked' | 'onChange'>;

const track = css`
  position: relative;
  display: inline-flex;
  align-items: center;
  border: none;
  border-radius: var(--haze-radius-full);
  background: var(--haze-color-bg-muted);
  cursor: pointer;
  padding: calc(var(--haze-space-1) / 2);
  transition: background var(--haze-duration-normal);

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  @media (forced-colors: active) {
    border: 1px solid CanvasText;

    &:focus-visible {
      outline-offset: 2px;
    }

    &:disabled {
      opacity: 1;
      border-color: GrayText;

      & [data-slot='thumb'] {
        background: GrayText;
      }
    }
  }
`;

const trackChecked = css`
  background: var(--haze-color-primary);

  @media (forced-colors: active) {
    background: Highlight;
    border-color: Highlight;

    & [data-slot='thumb'] {
      background: HighlightText;
    }

    &:disabled {
      background: GrayText;
      border-color: GrayText;

      & [data-slot='thumb'] {
        background: Canvas;
      }
    }
  }
`;

const thumb = css`
  display: block;
  border-radius: var(--haze-radius-full);
  background: var(--haze-color-text-inverse);
  transition: transform var(--haze-duration-normal);
  box-shadow: var(--haze-shadow-sm);
`;

export default function SwitchCore({
  checked,
  onChange,
  onNativeClick,
  size = 'md',
  className,
  ref,
  ...rest
}: SwitchCoreProps) {
  return (
    <button
      ref={ref}
      type='button'
      role='switch'
      data-slot='switch'
      aria-checked={checked}
      x-class={[
        track,
        focusRingVisible,
        trackSizes[size],
        checked && trackChecked,
        className,
      ]}
      onClick={(e) => {
        onChange(!checked);
        onNativeClick?.(e);
      }}
      {...rest}
    >
      <span
        data-slot='thumb'
        x-class={[thumb, thumbSizes[size], checked && thumbCheckedSizes[size]]}
      />
    </button>
  );
}

export type { SwitchCoreProps };
