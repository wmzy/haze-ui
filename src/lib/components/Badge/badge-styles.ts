import {css} from '@linaria/core';

import { chipSizeMd, chipSizeSm } from '../../utils/chip-size-skin';
import { statusSubtleColors } from '../../utils/status-skin';


export const base = css`
  display: inline-flex;
  align-items: center;
  border-radius: var(--haze-radius-full);
  font-family: var(--haze-font-sans);
  font-weight: var(--haze-weight-medium);
  line-height: var(--haze-leading-tight);
  white-space: nowrap;
`;

export const colors = statusSubtleColors;

export const sizes = {
  sm: css`
    ${chipSizeSm}
  `,
  md: css`
    ${chipSizeMd}
  `,
} as const;
