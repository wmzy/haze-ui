import { css } from '@linaria/core';


export const row = css`
  position: relative;
`;

export const rowDraggable = css`
  cursor: grab;
  touch-action: none;

  & [role='treeitem'] {
    cursor: inherit;
  }
`;

export const rowDragging = css`
  z-index: var(--haze-z-local-1);
`;

export const rowInSubtree = css`
  opacity: 0.35;
`;

export const grip = css`
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  margin-inline-end: var(--haze-space-1);
  color: var(--haze-color-text-muted);
  cursor: grab;
  touch-action: none;

  svg {
    width: 10px;
    height: 14px;
  }
`;
