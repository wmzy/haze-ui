import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import { css } from '@linaria/core';

import { statusSolidColors } from '../../utils/status-solid-skin';

type IndicatorProps = {
  label?: ReactNode;
  showZero?: boolean;
  color?: 'primary' | 'danger' | 'success' | 'warning';
  position?: 'top-start' | 'top-end' | 'bottom-start' | 'bottom-end';
  children: ReactNode;
} & Omit<ComponentPropsWithoutRef<'span'>, 'color' | 'content'>;

const host = css`
  position: relative;
  display: inline-flex;
`;

const badge = css`
  position: absolute;
  top: 0;
  inset-inline-end: 0;
  translate: 50% -50%;
  min-width: var(--haze-space-4);
  height: var(--haze-space-4);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding-inline: var(--haze-space-1);
  border-radius: var(--haze-radius-full);
  border: var(--haze-indicator-ring-width, 2px) solid var(--haze-color-bg);
  background: var(--haze-color-danger);
  color: var(--haze-color-text-inverse);
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-xs);
  font-weight: var(--haze-weight-medium);
  line-height: 1;
  pointer-events: none;

  @media (forced-colors: active) {
    border-color: Canvas;
    background: Mark;
    color: MarkText;
  }
`;

const dot = css`
  min-width: var(--haze-space-2);
  height: var(--haze-space-2);
  padding-inline: 0;
  border-radius: var(--haze-radius-full);
`;

const positions = {
  'top-start': css`
    inset-inline-end: auto;
    inset-inline-start: 0;
    translate: -50% -50%;
  `,
  'top-end': css`
  `,
  'bottom-start': css`
    top: auto;
    bottom: 0;
    inset-inline-end: auto;
    inset-inline-start: 0;
    translate: -50% 50%;
  `,
  'bottom-end': css`
    top: auto;
    bottom: 0;
    translate: 50% 50%;
  `,
} as const;

const tones = {
  primary: statusSolidColors.primary,
  danger: statusSolidColors.danger,
  success: statusSolidColors.success,
  warning: css`
    background: var(--haze-color-warning);
    color: var(--haze-color-text);
  `,
} as const;

export default function Indicator({
  label,
  showZero = false,
  color = 'danger',
  position = 'top-end',
  className,
  children,
  ...rest
}: IndicatorProps) {
  const isDot =
    label === undefined || label === null || label === false || label === '';
  const hidden = !isDot && !showZero && label === 0;
  return (
    <span data-slot='indicator' x-class={[host, className]} {...rest}>
      {children}
      {!hidden && (
        <span
          data-slot={isDot ? 'dot' : 'badge'}
          aria-hidden='true'
          x-class={[badge, isDot && dot, tones[color], positions[position]]}
        >
          {isDot ? '' : label}
        </span>
      )}
    </span>
  );
}

export type { IndicatorProps };
