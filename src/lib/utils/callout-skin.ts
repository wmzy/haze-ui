import { css } from '@linaria/core';

import { statusSubtleColors } from './status-skin';


export const calloutSurface = css`
  display: flex;
  padding: var(--haze-space-3) var(--haze-space-4);
  border-radius: var(--haze-radius-md);
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
`;

export const calloutContent = css`
  flex: 1;
`;

export const calloutColors = {
  default: statusSubtleColors.default,
  primary: statusSubtleColors.primary,
  info: statusSubtleColors.info,
  success: statusSubtleColors.success,
  warning: statusSubtleColors.warning,
  danger: statusSubtleColors.danger,
} as const;

export const calloutBorders = {
  default: css`
    border: 1px solid var(--haze-color-border);
  `,
  primary: css`
    border: 1px solid
      color-mix(in srgb, var(--haze-color-primary) 25%, transparent);
  `,
  info: css`
    border: 1px solid
      color-mix(in srgb, var(--haze-color-info) 25%, transparent);
  `,
  success: css`
    border: 1px solid
      color-mix(in srgb, var(--haze-color-success) 25%, transparent);
  `,
  warning: css`
    border: 1px solid
      color-mix(in srgb, var(--haze-color-warning) 25%, transparent);
  `,
  danger: css`
    border: 1px solid
      color-mix(in srgb, var(--haze-color-danger) 25%, transparent);
  `,
} as const;
