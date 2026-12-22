import { css } from '@linaria/core';


export const solidVariant = css`
  background: var(--haze-color-primary);
  color: var(--haze-color-text-inverse);

  &:hover {
    background: var(--haze-color-primary-hover);
  }

  &:active {
    background: var(--haze-color-primary-active);
  }
`;

export const ghostVariant = css`
  background: transparent;
  color: var(--haze-color-text);

  &:hover {
    background: var(--haze-color-bg-subtle);
  }

  &:active {
    background: var(--haze-color-bg-muted);
  }
`;
