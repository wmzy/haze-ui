import { css } from '@linaria/core';


export const statusStrokeColors = {
  default: css`
    stroke: var(--haze-color-text-secondary);
  `,
  primary: css`
    stroke: var(--haze-color-primary);
  `,
  success: css`
    stroke: var(--haze-color-success);
  `,
  warning: css`
    stroke: var(--haze-color-warning);
  `,
  danger: css`
    stroke: var(--haze-color-danger);
  `,
  info: css`
    stroke: var(--haze-color-info);
  `,
} as const;
