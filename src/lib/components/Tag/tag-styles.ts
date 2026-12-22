import {css} from '@linaria/core';

import { chipSizeMd, chipSizeSm } from '../../utils/chip-size-skin';
import { statusSubtleColors } from '../../utils/status-skin';


export const base = css`
  display: inline-flex;
  align-items: center;
  gap: var(--haze-space-1);
  border-radius: var(--haze-radius-md);
  font-family: var(--haze-font-sans);
  font-weight: var(--haze-weight-medium);
  line-height: var(--haze-leading-tight);
  white-space: nowrap;
`;

export const colors = statusSubtleColors;

export const tagSizes = {
  sm: css`
    ${chipSizeSm}
  `,
  md: css`
    ${chipSizeMd}
  `,
} as const;

export const linkShape = css`
  text-decoration: none;
`;

export const closeBtn = css`
  &[data-slot='remove-button'] {
    font-size: inherit;
  }
`;
