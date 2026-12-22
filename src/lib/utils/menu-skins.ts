import { css } from '@linaria/core';


export const menuItemBase = css`
  display: flex;
  align-items: center;
  width: 100%;
  padding: var(--haze-space-2) var(--haze-space-3);
  border: none;
  background: transparent;
  color: var(--haze-color-text);
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
  text-align: start;
  cursor: pointer;
  transition: background var(--haze-duration-fast);

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

export const menuItemStates = css`
  &:hover,
  &[aria-expanded='true'] {
    background: var(--haze-color-bg-subtle);
  }

  &:active {
    background: var(--haze-color-bg-muted);
  }

  &:focus-visible {
    outline: none;
    background: var(--haze-color-bg-subtle);
    box-shadow: inset 0 0 0 2px var(--haze-color-focus-ring);
  }

  text-decoration: none;

  &[aria-disabled='true'] {
    opacity: 0.5;
    cursor: not-allowed;
    pointer-events: none;
  }

  @media (forced-colors: active) {
    &:focus-visible {
      outline: 2px solid Highlight;
      outline-offset: -2px;
    }
  }
`;

export const menuPopupItem = css`
  border-radius: var(--haze-radius-sm);

  &:hover,
  &[aria-expanded='true'] {
    background: var(--haze-color-bg-muted);
  }

  &:active {
    background: var(--haze-color-bg-subtle);
  }
`;

export const menuOptionStates = css`
  &:hover {
    background: var(--haze-color-bg-subtle);
  }

  &:active {
    background: var(--haze-color-bg-muted);
  }

  &:focus-visible {
    outline: none;
    background: var(--haze-color-bg-subtle);
    box-shadow: inset 0 0 0 2px var(--haze-color-focus-ring);
  }
`;

export const menuChevron = css`
  &::after {
    content: '›';
    margin-inline-start: auto;
    color: var(--haze-color-text-muted);
  }

  [dir='rtl'] &::after {
    content: '‹';
  }
`;

export const menuItemDanger = css`
  color: var(--haze-color-danger);

  &:hover,
  &:active {
    background: var(--haze-color-danger-subtle);
  }
`;

export const menuItemIcon = css`
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  margin-inline-end: var(--haze-space-2);

  & svg {
    width: 1em;
    height: 1em;
  }
`;

export const menuItemKbd = css`
  margin-inline-start: auto;
  padding-inline-start: var(--haze-space-3);
  color: var(--haze-color-text-muted);
  font-family: var(--haze-font-mono);
  font-size: var(--haze-text-xs);
`;

export const menuItemIndicator = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 1em;
  height: 1em;
  margin-inline-end: var(--haze-space-2);
`;

export const menuGroup = css`
  display: block;
`;

export const menuGroupLabel = css`
  padding: var(--haze-space-2) var(--haze-space-3) var(--haze-space-1);
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-xs);
  font-weight: var(--haze-weight-medium);
  color: var(--haze-color-text-muted);
`;

export const menuPanel = css`
  box-sizing: border-box;
  min-width: 10rem;
  padding: var(--haze-space-1);
  background: var(--haze-color-bg);
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-md);
  box-shadow: var(--haze-shadow-md);

  @media (forced-colors: active) {
    border-color: CanvasText;
  }
`;

export const menuPanelLg = css`
  box-sizing: border-box;
  min-width: var(--haze-menu-min-width, 160px);
  padding: var(--haze-space-1) 0;
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-lg);
  background: var(--haze-color-bg);
  box-shadow: var(--haze-shadow-lg);

  @media (forced-colors: active) {
    border-color: CanvasText;
  }
`;

export const menuDivider = css`
  height: 1px;
  margin: var(--haze-space-1) 0;
  background: var(--haze-color-border);
`;
