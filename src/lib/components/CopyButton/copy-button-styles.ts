import {css} from '@linaria/core';


export const iconSizes = {
  sm: css`
    width: var(--haze-space-3);
    height: var(--haze-space-3);
  `,
  md: css`
    width: var(--haze-space-4);
    height: var(--haze-space-4);
  `,
  lg: css`
    width: var(--haze-space-5);
    height: var(--haze-space-5);
  `,
} as const;

export const copiedSkin = css`
  &[data-copied] {
    color: var(--haze-color-success);
  }
`;
