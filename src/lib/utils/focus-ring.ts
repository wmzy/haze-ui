import { css } from '@linaria/core';

import { focusRingDeclarations } from './focus-ring-delta';

export const focusRingVisible = css`
  &:focus-visible {
${focusRingDeclarations}
  }
`;

export const outlineFocusVisible = css`
  &:focus-visible {
    outline: 2px solid var(--haze-color-focus-ring);
  }
`;
