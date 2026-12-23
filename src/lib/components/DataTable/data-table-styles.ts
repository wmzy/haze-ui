import { css } from '@linaria/core';


export const root = css`
  display: flex;
  flex-direction: column;
  container-type: inline-size;
  container-name: data-table;

  @container data-table (max-width: 32rem) {
    & [data-slot='toolbar'] {
      justify-content: flex-start;
    }
  }
`;

export const scrollArea = css`
  overflow-x: auto;
`;

export const stickyScrollArea = css`
  flex: 1;
  min-height: 0;
  overflow: auto;
`;

export const virtualArea = css`
  flex: 1;
  min-height: 0;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-gutter: stable;
`;

export const fixedLayout = css`
  table-layout: fixed;
`;

export const virtualRowTable = css`
  height: 100%;
`;

export const footer = css`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  margin-top: var(--haze-space-3);
`;

export const toolbar = css`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: var(--haze-space-2);
  margin-bottom: var(--haze-space-3);
`;

export const footerMenu = css`
  margin-inline-end: auto;
`;

export const columnsTrigger = css`
  display: inline-flex;
  align-items: center;
  gap: var(--haze-space-1);
  padding: var(--haze-space-1) var(--haze-space-2);
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-md);
  background: var(--haze-color-bg);
  color: var(--haze-color-text);
  font-size: var(--haze-text-sm);
  font-family: var(--haze-font-sans);

  &:hover {
    border-color: var(--haze-color-border-hover);
    background: var(--haze-color-bg-subtle);
  }
`;

export const toggleRow = css`
  display: flex;
  align-items: center;
  padding: var(--haze-space-1) var(--haze-space-2);
  border-radius: var(--haze-radius-sm);
  cursor: pointer;
  font-size: var(--haze-text-sm);

  &:hover {
    background: var(--haze-color-bg-subtle);
  }
`;

export const endSentinelClass = css`
  height: 1px;
`;

export const summaryFoot = css`
  & td {
    padding: var(--haze-space-2) var(--haze-space-3);
    border-top: 2px solid var(--haze-color-border);
    color: var(--haze-color-text);
    font-weight: var(--haze-weight-semibold);
    white-space: nowrap;
  }
`;

export const stickyFoot = css`
  & td {
    position: sticky;
    bottom: 0;
    z-index: var(--haze-z-local-2);
    background: var(--haze-color-bg);
    box-shadow: var(--haze-shadow-sm);
  }
`;

export const sizeSm = css`
  & > thead > tr > th,
  & > tbody > tr > td:not([data-slot='panel-cell']):not([data-slot='empty-cell']),
  & > tfoot > tr > td {
    padding: var(--haze-space-1) var(--haze-space-2);
  }
`;

export const sizeLg = css`
  & > thead > tr > th,
  & > tbody > tr > td:not([data-slot='panel-cell']):not([data-slot='empty-cell']),
  & > tfoot > tr > td {
    padding: var(--haze-space-3) var(--haze-space-4);
  }
`;
