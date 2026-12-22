import { css } from '@linaria/core';


export const statusSolidColors = {
  default: css`
    background: var(--haze-color-text-secondary);
  `,
  primary: css`
    background: var(--haze-color-primary);
  `,
  success: css`
    background: var(--haze-color-success);
  `,
  warning: css`
    background: var(--haze-color-warning);
  `,
  danger: css`
    background: var(--haze-color-danger);
  `,
  info: css`
    background: var(--haze-color-info);
  `,
} as const;
