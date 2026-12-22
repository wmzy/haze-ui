import type { TabsVariant } from './TabsContext';

import { css } from '@linaria/core';



const lineTab = css`
  border-bottom: 2px solid transparent;
  margin-bottom: -1px;
`;

const lineTabActive = css`
  color: var(--haze-color-primary);
  border-bottom-color: var(--haze-color-primary);

  @media (forced-colors: active) {
    &[aria-selected='true'] {
      background: Highlight;
      color: HighlightText;
      border-bottom-color: Highlight;
    }
  }
`;


const cardTab = css`
  border: 1px solid transparent;
  border-radius: var(--haze-radius-md) var(--haze-radius-md) var(--haze-radius-none) var(--haze-radius-none);

  &:hover {
    background: var(--haze-color-bg-subtle);
  }

  @media (forced-colors: active) {
    outline: 1px solid CanvasText;
    outline-offset: -1px;
  }
`;

const cardTabActive = css`
  background: var(--haze-color-bg);
  border-color: var(--haze-color-border);
  color: var(--haze-color-text);

  @media (forced-colors: active) {
    &[aria-selected='true'] {
      background: Highlight;
      color: HighlightText;
      border-color: Highlight;
    }
  }
`;


const pillTab = css`
  border-radius: var(--haze-radius-full);

  @media (forced-colors: active) {
    outline: 1px solid CanvasText;
    outline-offset: -1px;
  }
`;

const pillTabActive = css`
  background: var(--haze-color-bg);
  color: var(--haze-color-text);
  box-shadow: var(--haze-shadow-sm);

  @media (forced-colors: active) {
    &[aria-selected='true'] {
      background: Highlight;
      color: HighlightText;
    }
  }
`;

export const tabVariants: Record<TabsVariant, { idle: string; active: string }> = {
  line: { idle: lineTab, active: lineTabActive },
  card: { idle: cardTab, active: cardTabActive },
  pill: { idle: pillTab, active: pillTabActive },
};

export const listVariants: Record<TabsVariant, string> = {
  line: css`
    border-bottom: 1px solid var(--haze-color-border);
  `,
  card: css`
    gap: var(--haze-space-2);
  `,
  pill: css`
    gap: 2px;
    padding: 2px;
    background: var(--haze-color-bg-muted);
    border-radius: var(--haze-radius-full);
  `,
};
