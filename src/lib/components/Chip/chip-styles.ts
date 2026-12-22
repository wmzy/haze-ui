import {css} from '@linaria/core';

import { statusSubtleColors } from '../../utils/status-skin';


export const base = css`
  display: inline-flex;
  align-items: center;
  gap: var(--haze-space-1);
  border-radius: var(--haze-radius-full);
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-xs);
  font-weight: var(--haze-weight-medium);
  white-space: nowrap;
  line-height: 1;
  padding: var(--haze-space-1) var(--haze-space-3);
`;

export const solidColors = statusSubtleColors;

export const outlineColors = {
  default: css`border: 1px solid var(--haze-color-border); color: var(--haze-color-text-secondary);`,
  primary: css`border: 1px solid var(--haze-color-primary); color: var(--haze-color-primary);`,
  success: css`border: 1px solid var(--haze-color-success); color: var(--haze-color-success);`,
  warning: css`border: 1px solid var(--haze-color-warning); color: var(--haze-color-warning);`,
  danger: css`border: 1px solid var(--haze-color-danger); color: var(--haze-color-danger);`,
  info: css`border: 1px solid var(--haze-color-info); color: var(--haze-color-info);`,
} as const;

export const chipVariants = {
  solid: solidColors,
  outline: outlineColors,
} as const;

export const iconStyle = css`
  display: inline-flex;
  align-items: center;
`;

export const closeBtnGap = css`
  margin-inline-start: var(--haze-space-1);
`;
