import { css } from '@linaria/core';

export const checkMarkGlyph = css`
  &::after {
    width: 5px;
    height: 9px;
    border: solid var(--haze-color-text-inverse);
    border-width: 0 2px 2px 0;
    transform: rotate(45deg);
  }
`;
