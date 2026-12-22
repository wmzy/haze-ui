import {css} from '@linaria/core';


export const snippet = css`
  display: inline-flex;
  align-items: center;
  gap: var(--haze-space-1);
  max-width: 100%;
  padding-inline: var(--haze-space-3) var(--haze-space-1);
  padding-block: var(--haze-space-1);
  background: var(--haze-color-bg-muted);
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-md);
  font-family: var(--haze-font-mono);
`;

export const content = css`
  font-family: inherit;
  font-size: var(--haze-text-sm);
  line-height: var(--haze-leading-relaxed);
  color: var(--haze-color-text);
`;
