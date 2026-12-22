import {css} from '@linaria/core';


const trackSm = css`
  width: 2.25rem;
  height: var(--haze-space-6);
`;

const trackMd = css`
  width: var(--haze-space-10);
  height: var(--haze-space-6);
`;

const trackLg = css`
  width: var(--haze-space-12);
  height: 26px;
`;

const thumbSm = css`
  --haze-switch-thumb-w: var(--haze-space-4);
  width: var(--haze-switch-thumb-w);
  height: var(--haze-switch-thumb-w);
`;

const thumbMd = css`
  --haze-switch-thumb-w: 18px;
  width: var(--haze-switch-thumb-w);
  height: var(--haze-switch-thumb-w);
`;

const thumbLg = css`
  --haze-switch-thumb-w: 22px;
  width: var(--haze-switch-thumb-w);
  height: var(--haze-switch-thumb-w);
`;

const thumbCheckedSm = css`
  transform: translateX(var(--haze-switch-thumb-w));
`;

const thumbCheckedMd = css`
  transform: translateX(var(--haze-switch-thumb-w));
`;

const thumbCheckedLg = css`
  transform: translateX(var(--haze-switch-thumb-w));
`;

export const trackSizes = {
  sm: trackSm,
  md: trackMd,
  lg: trackLg,
} as const;

export const thumbSizes = {
  sm: thumbSm,
  md: thumbMd,
  lg: thumbLg,
} as const;

export const thumbCheckedSizes = {
  sm: thumbCheckedSm,
  md: thumbCheckedMd,
  lg: thumbCheckedLg,
} as const;
