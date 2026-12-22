import type { AgenticStatus } from './agentic-status';

import { css } from '@linaria/core';

import { focusRingDeclarations } from './focus-ring-delta';


export const timelineList = css`
  display: flex;
  flex-direction: column;
  font-family: var(--haze-font-sans);
`;

export const timelineRow = css`
  display: flex;
  gap: var(--haze-space-3);
  position: relative;

  &:last-child {
    padding-block-end: 0;
  }
`;

export const timelineDot = css`
  border-radius: var(--haze-radius-full);
  flex-shrink: 0;
  z-index: var(--haze-z-local-1);
`;

export const timelineLabel = css`
  font-size: var(--haze-text-sm);
  font-weight: var(--haze-weight-medium);
  color: var(--haze-color-text);
`;

export const timelineDescription = css`
  font-size: var(--haze-text-xs);
  color: var(--haze-color-text-muted);
  margin-top: var(--haze-space-1);
`;

export const labelStruck = css`
  color: var(--haze-color-text-muted);
  text-decoration: line-through;
`;

export const statusDot = css`
  width: var(--haze-space-5);
  height: var(--haze-space-5);
  border-radius: var(--haze-radius-full);
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.5rem;
  line-height: 1;
`;

export const statusDotPending = css`
  border: 2px solid var(--haze-color-border);
  background: var(--haze-color-bg);
`;

export const statusDotActive = css`
  border: 2px solid var(--haze-color-primary);
  background: var(--haze-color-primary);
`;

export const statusDotRunning = css`
  border: 2px solid var(--haze-color-primary);
  background: var(--haze-color-primary);
  position: relative;

  &::after {
    content: '';
    position: absolute;
    inset: -0.3125rem;
    border-radius: var(--haze-radius-full);
    border: 2px solid var(--haze-color-primary);
    animation: timeline-pulse 1.6s var(--haze-ease) infinite;
  }

  @media (prefers-reduced-motion: reduce) {
    &::after {
      animation-duration: 0.01ms;
      animation-iteration-count: 1;
    }
  }

  @keyframes timeline-pulse {
    0% {
      transform: scale(0.6);
      opacity: 0.8;
    }

    70%,
    100% {
      transform: scale(1.4);
      opacity: 0;
    }
  }
`;

export const statusDotDone = css`
  border: 2px solid var(--haze-color-success);
  background: var(--haze-color-success);
  color: var(--haze-color-text-inverse);
`;

export const statusDotError = css`
  border: 2px solid var(--haze-color-danger);
  background: var(--haze-color-danger);
  color: var(--haze-color-text-inverse);
`;

export const statusGlyphs: Partial<Record<AgenticStatus, string>> = {
  done: '✓',
  error: '!',
};

export const itemStacked = css`
  display: block;
`;

export const headerButton = css`
  display: flex;
  align-items: flex-start;
  gap: var(--haze-space-3);
  width: 100%;
  padding: 0;
  border: none;
  background: none;
  font: inherit;
  color: inherit;
  text-align: start;
  cursor: pointer;
  border-radius: var(--haze-radius-md);

  &:hover {
    background: var(--haze-color-bg-subtle);
  }

  &:focus-visible {
${focusRingDeclarations}
  }
`;

export const chevronPair = {
  closed: css`
    display: inline-flex;
    flex-shrink: 0;
    margin-block-start: var(--haze-space-1);
    color: var(--haze-color-text-muted);
    transform: rotate(0deg);
    transition: transform var(--haze-duration-fast) var(--haze-ease);
  `,
  open: css`
    transform: rotate(90deg);
  `,
} as const;

export const panelBase = css`
  padding-inline-start: calc(var(--haze-space-5) + var(--haze-space-3));
  padding-block: var(--haze-space-1) var(--haze-space-2);
  font-size: var(--haze-text-sm);
  color: var(--haze-color-text-secondary);
`;

export const disclosureMonoBody = css`
  font-family: var(--haze-font-mono);
  font-size: var(--haze-text-xs);
  white-space: pre-wrap;
  word-break: break-all;
`;
