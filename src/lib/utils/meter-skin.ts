import { css } from '@linaria/core';


export const meterTrack = css`
  height: 4px;
  border-radius: var(--haze-radius-full);
  overflow: hidden;
`;

export const meterFill = css`
  height: 100%;
  border-radius: inherit;
  transition: width var(--haze-duration-normal) var(--haze-ease);
`;
