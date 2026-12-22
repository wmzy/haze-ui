import { css } from '@linaria/core';

export const choiceBase = css`
  appearance: none;
  width: var(--haze-space-6);
  height: var(--haze-space-6);
  border: 1px solid var(--haze-color-border);
  background: var(--haze-color-bg);
  cursor: pointer;
  margin: var(--haze-space-1);
  transition:
    background var(--haze-duration-fast),
    border-color var(--haze-duration-fast),
    box-shadow var(--haze-duration-fast);
  flex-shrink: 0;
  position: relative;

  &:hover {
    border-color: var(--haze-color-border-hover);
  }

  &:focus-visible {
    outline: none;
    box-shadow: 0 0 0 3px var(--haze-color-focus-ring);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  @media (forced-colors: active) {
    border-color: CanvasText;

    &:focus-visible {
      outline: 2px solid Highlight;
      outline-offset: 2px;
    }

    &:disabled {
      opacity: 1;
      border-color: GrayText;
    }
  }
`;

export const choiceLabel = css`
  display: inline-flex;
  align-items: center;
  gap: var(--haze-space-2);
  cursor: pointer;
`;
