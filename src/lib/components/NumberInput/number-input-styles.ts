import {css} from '@linaria/core';

import {fieldSizes} from '../../utils/field-skin';

export const inputSizes = fieldSizes;

const btnSm = css`
  padding: 0 var(--haze-space-2);
  font-size: var(--haze-text-sm);
`;

const btnMd = css`
  padding: 0 var(--haze-space-3);
  font-size: var(--haze-text-sm);
`;

const btnLg = css`
  padding: 0 var(--haze-space-3);
  font-size: var(--haze-text-base);
`;

export const btnSizes = {
  sm: btnSm,
  md: btnMd,
  lg: btnLg,
} as const;
