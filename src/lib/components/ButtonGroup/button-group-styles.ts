import { css } from '@linaria/core';

import { attachedRow } from '../../utils/seam-skin';


const groupBox = css`
  display: inline-flex;
  align-items: stretch;

  &[data-orientation='vertical'] {
    flex-direction: column;
  }

  & > [data-slot='separator'] {
    flex: none;
    align-self: stretch;
  }
`;

export const group = `${attachedRow} ${groupBox}`;

export const separatorBase = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
`;

export const separatorRule = css`
  inline-size: 1px;
  margin-block: var(--haze-space-1);
  background: var(--haze-color-border);
`;

export const separatorRuleHorizontal = css`
  inline-size: auto;
  block-size: 1px;
  margin-block: 0;
  margin-inline: var(--haze-space-1);
`;

export const separatorIcon = css`
  padding-inline: var(--haze-space-1);
  color: var(--haze-color-text-muted);
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
  line-height: var(--haze-leading-tight);
  white-space: nowrap;
`;

export const separatorInverse = css`
  background: var(--haze-color-text-inverse);
  opacity: 0.35;
`;

export const separatorIconInverse = css`
  color: var(--haze-color-text-inverse);
  opacity: 0.8;
`;
