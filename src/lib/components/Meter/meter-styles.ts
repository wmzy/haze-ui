import {css} from '@linaria/core';

import { trackSizeLg, trackSizeMd, trackSizeSm } from '../../utils/track-size-skin';


export const root = css`
  display: block;
  width: 100%;
`;

export const header = css`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--haze-space-3);
  margin-block-end: var(--haze-space-2);
`;

export const label = css`
  font-size: var(--haze-text-sm);
  color: var(--haze-color-text);
`;

export const value = css`
  font-size: var(--haze-text-sm);
  font-variant-numeric: tabular-nums;
  color: var(--haze-color-text-secondary);
`;

export const track = css`
  width: 100%;
  background: var(--haze-color-bg-muted);
  border-radius: var(--haze-radius-full);
  overflow: hidden;

  &[data-color='success'] {
    background: var(--haze-color-success-subtle);
  }

  &[data-color='warning'] {
    background: var(--haze-color-warning-subtle);
  }

  &[data-color='danger'] {
    background: var(--haze-color-danger-subtle);
  }

  &[data-color='info'] {
    background: var(--haze-color-info-subtle);
  }

  @media (forced-colors: active) {
    & > [data-slot='bar'] {
      background: Highlight;
    }
  }
`;

export const trackSizes = {
  sm: css`${trackSizeSm}`,
  md: css`${trackSizeMd}`,
  lg: css`${trackSizeLg}`,
} as const;

export const bar = css`
  background: var(--haze-color-primary);

  &[data-color='default'] {
    background: var(--haze-color-text-secondary);
  }

  &[data-color='success'] {
    background: var(--haze-color-success);
  }

  &[data-color='warning'] {
    background: var(--haze-color-warning);
  }

  &[data-color='danger'] {
    background: var(--haze-color-danger);
  }

  &[data-color='info'] {
    background: var(--haze-color-info);
  }
`;
