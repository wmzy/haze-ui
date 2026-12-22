import { css } from '@linaria/core';

import { gridCollapse, gridCollapseChild } from '../../utils/grid-collapse-skin';


export const contentOuter = css`
  ${gridCollapse('var(--haze-ease-in-out)')}
`;

export const contentInner = css`
  ${gridCollapseChild}
`;
