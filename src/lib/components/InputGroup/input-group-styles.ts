import { css } from '@linaria/core';

import { attachedRowStretched } from '../../utils/seam-skin';


export const group = attachedRowStretched;

export const addon = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  padding-inline: var(--haze-space-3);
  border: 1px solid var(--haze-color-border);
  background: var(--haze-color-bg-muted);
  color: var(--haze-color-text-secondary);
  font-family: var(--haze-font-sans);
  line-height: var(--haze-leading-normal);
  white-space: nowrap;

  @media (forced-colors: active) {
    border-color: CanvasText;
  }
`;

const addonSm = css`
  padding-block: var(--haze-space-1);
  font-size: var(--haze-text-sm);
`;

const addonMd = css`
  padding-block: var(--haze-space-2);
  font-size: var(--haze-text-sm);
`;

const addonLg = css`
  padding-block: var(--haze-space-3);
  font-size: var(--haze-text-base);
`;

export const addonSizes = {
  sm: addonSm,
  md: addonMd,
  lg: addonLg,
} as const;
