import { css } from '@linaria/core';

export const monoPanelBase = css`
  font-family: var(--haze-font-mono);
  font-size: var(--haze-text-xs);
  line-height: var(--haze-leading-relaxed);
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-md);
  overflow: hidden;
`;

export const monoPanelHeader = css`
  display: flex;
  padding: var(--haze-space-2) var(--haze-space-3);
  background: var(--haze-color-bg-muted);
  border-bottom: 1px solid var(--haze-color-border);
`;
