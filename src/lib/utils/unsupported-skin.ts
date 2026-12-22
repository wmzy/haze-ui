import { css } from '@linaria/core';

export const unsupportedNotice = css`
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px dashed var(--haze-color-border);
  border-radius: var(--haze-radius-md);
  color: var(--haze-color-text-muted);
  font-size: var(--haze-text-sm);
`;
