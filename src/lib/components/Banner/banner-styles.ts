import {css} from '@linaria/core';

import { calloutColors } from '../../utils/callout-skin';


export const banner = css`
  align-items: center;
  justify-content: space-between;

  @media (forced-colors: active) {
    border: 1px solid CanvasText;
  }
`;

export const colors = calloutColors;

export const closeBtnSize = css`
  &[data-slot='close'] {
    padding: var(--haze-space-2);
    min-width: 2.5rem;
    min-height: 2.5rem;
  }
`;
