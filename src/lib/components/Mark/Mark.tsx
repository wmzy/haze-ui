import type { ComponentPropsWithoutRef } from 'react';

import { css } from '@linaria/core';

import { statusSubtleColors } from '../../utils/status-skin';

type MarkProps = {
  color?: 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info';
} & Omit<ComponentPropsWithoutRef<'mark'>, 'color'>;

const base = css`
  padding-inline: var(--haze-space-1);
  border-radius: var(--haze-radius-sm);
  background: var(--haze-color-warning-subtle);
  color: var(--haze-color-warning);

  @media (forced-colors: active) {
    background: Mark;
    color: MarkText;
  }
`;

const colors = {
  default: statusSubtleColors.default,
  warning: base,
  primary: statusSubtleColors.primary,
  success: statusSubtleColors.success,
  danger: statusSubtleColors.danger,
  info: statusSubtleColors.info,
} as const;

export default function Mark({ color = 'warning', className, ...rest }: MarkProps) {
  return <mark data-slot='mark' x-class={[colors[color], className]} {...rest} />;
}

export type { MarkProps };
