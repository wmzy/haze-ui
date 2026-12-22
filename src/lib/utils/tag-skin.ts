import { css } from '@linaria/core';


export const listWrap = css`
  display: flex;
  flex-wrap: wrap;
  gap: var(--haze-space-1);
  margin: 0;
  padding: 0;
  list-style: none;
`;

export const tag = css`
  display: inline-flex;
  align-items: center;
  gap: var(--haze-space-1);
  padding: var(--haze-space-0) var(--haze-space-2);
  background: var(--haze-color-bg-muted);
  border-radius: var(--haze-radius-sm);
  font-size: var(--haze-text-sm);
  color: var(--haze-color-text);
  line-height: var(--haze-leading-relaxed);
`;

export const removeBtn = css`
  display: inline-flex;
  align-items: center;
  background: none;
  border: none;
  cursor: pointer;
  color: var(--haze-color-text-muted);
  font-size: var(--haze-text-xs);
  padding: var(--haze-space-1);
  min-width: var(--haze-space-6);
  min-height: var(--haze-space-6);

  &:hover:not(:disabled) {
    color: var(--haze-color-text);
  }

  &:disabled {
    cursor: not-allowed;
  }
`;

export const tagFieldContainer = css`
  display: flex;
  flex-wrap: wrap;
  gap: var(--haze-space-1);
  padding: var(--haze-space-2) var(--haze-space-3);
  font-family: var(--haze-font-sans);
  min-height: calc(var(--haze-space-6) + var(--haze-space-3));
  align-items: center;
  transition:
    border-color var(--haze-duration-fast),
    box-shadow var(--haze-duration-fast);
`;
