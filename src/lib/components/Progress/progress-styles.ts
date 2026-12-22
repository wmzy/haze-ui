import {css} from '@linaria/core';

import { statusSolidColors } from '../../utils/status-solid-skin';
import { statusStrokeColors } from '../../utils/status-stroke-skin';
import { trackSizeLg, trackSizeMd, trackSizeSm } from '../../utils/track-size-skin';


export const barBase = css`
  width: 100%;
  background: var(--haze-color-bg-muted);
  border-radius: var(--haze-radius-full);
  overflow: hidden;

  @media (forced-colors: active) {
    & > [data-slot='fill'] {
      background: Highlight;
    }
  }
`;

export const barSizes = {
  sm: css`${trackSizeSm}`,
  md: css`${trackSizeMd}`,
  lg: css`${trackSizeLg}`,
} as const;

export const barFill = css`
  height: 100%;
  border-radius: var(--haze-radius-full);
  transition: width var(--haze-duration-slow) ease;
`;

export const colorMap = statusSolidColors;

export const circleBase = css`
  transform: rotate(-90deg);

  @media (forced-colors: active) {
    & [data-slot='track'] {
      stroke: GrayText;
    }

    & [data-slot='fill'] {
      stroke: Highlight;
    }
  }
`;

export const circleSizes = {
  sm: css`width: 32px; height: 32px;`,
  md: css`width: 48px; height: 48px;`,
  lg: css`width: 64px; height: 64px;`,
} as const;

export const circleBg = css`
  fill: none;
  stroke: var(--haze-color-bg-muted);
`;

export const circleFill = css`
  fill: none;
  stroke-linecap: round;
  transition: stroke-dashoffset var(--haze-duration-slow) ease;
`;

export const circleColorMap = statusStrokeColors;
