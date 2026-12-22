import {css} from '@linaria/core';


export const tagHandle = css`
  cursor: grab;
  touch-action: none;
  user-select: none;
`;

export const tagDragging = css`
  position: relative;
  z-index: var(--haze-z-local-1);
`;
