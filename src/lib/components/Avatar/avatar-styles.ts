import { css } from '@linaria/core';

export const avatarBase = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--haze-radius-full);
  background: var(--haze-color-bg-muted);
  color: var(--haze-color-text-secondary);
  font-family: var(--haze-font-sans);
  font-weight: var(--haze-weight-medium);
`;

export const avatarSizes = {
  sm: css`
    width: var(--haze-space-8);
    height: var(--haze-space-8);
    font-size: var(--haze-text-xs);
  `,
  md: css`
    width: var(--haze-space-10);
    height: var(--haze-space-10);
    font-size: var(--haze-text-sm);
  `,
  lg: css`
    width: calc(var(--haze-space-12) + var(--haze-space-2));
    height: calc(var(--haze-space-12) + var(--haze-space-2));
    font-size: var(--haze-text-lg);
  `,
} as const;
