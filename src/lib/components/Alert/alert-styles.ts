import {css} from '@linaria/core';

import { calloutBorders, calloutColors } from '../../utils/callout-skin';


export const base = css`
  align-items: flex-start;
  gap: var(--haze-space-3);
  line-height: var(--haze-leading-normal);
`;

export const colors = calloutColors;

export const borders = calloutBorders;
