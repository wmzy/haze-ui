import { css } from '@linaria/core';

export const calendarWrapper = css`
  padding: var(--haze-space-3);
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
`;

export const header = css`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--haze-space-2);
  margin-block-end: var(--haze-space-2);
`;

export const headerBtn = css`
  appearance: none;
  border: none;
  background: transparent;
  color: var(--haze-color-text);
  cursor: pointer;
  padding: var(--haze-space-1);
  border-radius: var(--haze-radius-sm);
  font-size: var(--haze-text-sm);
  font-family: var(--haze-font-sans);
  line-height: 1;

  &:hover {
    background: var(--haze-color-bg-subtle);
  }
`;

export const headerTitle = css`
  font-weight: var(--haze-weight-medium);
  color: var(--haze-color-text);
`;

export const headerTitles = css`
  display: inline-flex;
  align-items: baseline;
  gap: var(--haze-space-1);
`;

export const titleBtn = css`
  appearance: none;
  border: none;
  background: transparent;
  margin: 0;
  padding: 0;
  color: inherit;
  font-family: inherit;
  font-size: inherit;
  line-height: inherit;
  cursor: pointer;
  border-radius: var(--haze-radius-sm);

  &:hover {
    background: var(--haze-color-bg-subtle);
  }
`;

export const headerTrailing = css`
  display: inline-flex;
  align-items: center;
  gap: var(--haze-space-1);
`;

export const grid = css`
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 1px;
  text-align: center;
`;

export const rowContents = css`
  display: contents;
`;

export const cellContents = css`
  display: contents;
`;

export const weekday = css`
  padding: var(--haze-space-1);
  font-weight: var(--haze-weight-medium);
  color: var(--haze-color-text-muted);
  font-size: var(--haze-text-xs);
`;

export const weekNumber = css`
  padding: var(--haze-space-2);
  color: var(--haze-color-text-muted);
  font-size: var(--haze-text-xs);
`;

export const weekNumberSelected = css`
  color: var(--haze-color-primary);
  font-weight: var(--haze-weight-medium);
`;

export const dayContent = css`
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: var(--haze-space-1);
`;

export const dayBtn = css`
  appearance: none;
  border: none;
  background: transparent;
  color: var(--haze-color-text);
  cursor: pointer;
  padding: var(--haze-space-2);
  border-radius: var(--haze-radius-sm);
  font-size: var(--haze-text-sm);
  line-height: 1.5;
  transition: background var(--haze-duration-fast) var(--haze-ease);

  &:hover {
    background: var(--haze-color-bg-subtle);
  }

  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }
`;

export const daySelected = css`
  background: var(--haze-color-primary);
  color: var(--haze-color-text-inverse);

  &:hover {
    background: var(--haze-color-primary-hover);
  }
`;

export const dayInRange = css`
  background: var(--haze-color-primary-subtle);
`;

export const dayOutside = css`
  color: var(--haze-color-text-muted);
`;

export const monthPanels = css`
  display: flex;
  align-items: flex-start;
  gap: var(--haze-space-4);
`;

export const monthPanel = css`
  display: flex;
  flex-direction: column;
`;

export const paneHeader = css`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--haze-space-2);
  margin-block-end: var(--haze-space-2);
`;

export const quickSelect = css`
  display: flex;
  flex-direction: column;
`;

export const quickToolbar = css`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--haze-space-2);
  margin-block-end: var(--haze-space-2);
`;

export const quickGrid = css`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1px;
  text-align: center;
`;

export const quarterGrid = css`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1px;
  text-align: center;
`;
