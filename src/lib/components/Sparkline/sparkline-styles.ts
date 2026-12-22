import {css} from '@linaria/core';

import {statusStrokeColors} from '../../utils/status-stroke-skin';


export const base = css`
  display: inline-block;
  vertical-align: middle;
  overflow: visible;
`;

export const colorStrokes = statusStrokeColors;

export const colorFills = {
  default: css`fill: color-mix(in oklab, var(--haze-color-text-secondary) 12%, transparent);`,
  primary: css`fill: color-mix(in oklab, var(--haze-color-primary) 12%, transparent);`,
  success: css`fill: color-mix(in oklab, var(--haze-color-success) 12%, transparent);`,
  danger: css`fill: color-mix(in oklab, var(--haze-color-danger) 12%, transparent);`,
  warning: css`fill: color-mix(in oklab, var(--haze-color-warning) 12%, transparent);`,
  info: css`fill: color-mix(in oklab, var(--haze-color-info) 12%, transparent);`,
} as const;
