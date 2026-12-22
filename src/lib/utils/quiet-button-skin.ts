import { css } from '@linaria/core';

import { focusRingDeclarations } from './focus-ring-delta';


export const quietButton = css`
  display: inline-flex;
  align-items: center;
  gap: var(--haze-space-2);
  padding: var(--haze-space-1) var(--haze-space-3);
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-md);
  background: transparent;
  color: var(--haze-color-text);
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
  font-weight: var(--haze-weight-medium);
  line-height: var(--haze-leading-tight);
  cursor: pointer;
  user-select: none;
  transition:
    background var(--haze-duration-fast),
    border-color var(--haze-duration-fast);

  &:hover:not(:disabled) {
    border-color: var(--haze-color-border-hover);
    background: var(--haze-color-bg-subtle);
  }

  &:focus-visible {
${focusRingDeclarations}
  }
`;

export const quietIconButton = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  cursor: pointer;
  color: var(--haze-color-text-muted);
  transition:
    background var(--haze-duration-fast),
    color var(--haze-duration-fast);

  &:hover:not(:disabled) {
    color: var(--haze-color-text);
    background: var(--haze-color-bg-muted);
  }

  &:focus-visible {
${focusRingDeclarations}
  }
`;

export const textToggle = css`
  margin-top: var(--haze-space-1);
  border: none;
  background: none;
  color: var(--haze-color-primary);
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
  cursor: pointer;

  &:hover:not(:disabled) {
    color: var(--haze-color-primary-hover);
  }
`;

export const quietSquareButton = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: calc(var(--haze-space-8) + var(--haze-space-1));
  height: calc(var(--haze-space-8) + var(--haze-space-1));
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-md);
  background: var(--haze-color-bg);
  color: var(--haze-color-text);
  font-size: var(--haze-text-sm);
  cursor: pointer;

  &:hover:not(:disabled) {
    background: var(--haze-color-bg-subtle);
    border-color: var(--haze-color-border-hover);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

