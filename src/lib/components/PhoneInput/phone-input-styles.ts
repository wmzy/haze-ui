import { css } from '@linaria/core';

import { attachedRowStretched } from '../../utils/seam-skin';


export const root = css`
  display: block;
  inline-size: 100%;
`;

export const row = attachedRowStretched;

export const countrySelect = css`
  flex: none;
  inline-size: calc(var(--haze-space-12) * 2);
  text-overflow: ellipsis;
`;
