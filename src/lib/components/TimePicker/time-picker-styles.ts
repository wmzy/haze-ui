
import { css } from '@linaria/core';

import { classnames } from '../../utils/classnames';
import { focusRingVisible } from '../../utils/focus-ring';
import { focusRingForcedColors } from '../../utils/focus-ring-delta';
import { panelSurfaceBare, popoverPanelHidden } from '../../utils/panel-skin';

export const wrapper = css`
  position: relative;
  display: inline-block;
`;

export const trigger = css`
  display: block;
  width: 100%;
  line-height: var(--haze-leading-normal);
  cursor: pointer;
  box-sizing: border-box;
  font-variant-numeric: tabular-nums;

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  &::placeholder {
    color: var(--haze-color-text-muted);
  }
`;

const panelDeltas = css`
  display: flex;
  flex-direction: column;
  padding: var(--haze-space-2);
`;

export const panel = classnames(panelSurfaceBare, popoverPanelHidden, panelDeltas);

export const columns = css`
  display: flex;
  gap: var(--haze-space-1);
`;

export const columnWrap = css`
  position: relative;
  flex: 1;
  min-width: var(--haze-space-12);
  height: calc(var(--haze-space-8) * 7);

  &::before {
    content: '';
    position: absolute;
    inset-inline: var(--haze-space-1);
    top: calc(50% - var(--haze-space-8) / 2);
    height: var(--haze-space-8);
    border-radius: var(--haze-radius-sm);
    background: var(--haze-color-bg-subtle);
    pointer-events: none;
  }
`;

export const columnList = css`
  position: relative;
  z-index: var(--haze-z-local-1);
  height: 100%;
  overflow-y: auto;
  scrollbar-width: thin;
  overscroll-behavior: contain;
  padding-block: calc(var(--haze-space-8) * 3);
  outline: none;

  &:focus-visible {
    box-shadow: inset 0 0 0 3px var(--haze-color-focus-ring);

${focusRingForcedColors}
  }
`;

export const columnOption = css`
  display: flex;
  align-items: center;
  justify-content: center;
  height: var(--haze-space-8);
  border-radius: var(--haze-radius-sm);
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
  color: var(--haze-color-text);
  font-variant-numeric: tabular-nums;
  cursor: pointer;

  &:hover {
    background: var(--haze-color-bg-subtle);
  }
`;

export const columnOptionSelected = css`
  color: var(--haze-color-primary);
  font-weight: var(--haze-weight-medium);
`;

export const columnOptionDisabled = css`
  color: var(--haze-color-text-muted);
  cursor: not-allowed;

  &:hover {
    background: transparent;
  }
`;

export const footer = css`
  display: flex;
  justify-content: flex-end;
  margin-block-start: var(--haze-space-2);
`;

const nowButtonBase = css`
  appearance: none;
  border: none;
  background: transparent;
  padding: var(--haze-space-1) var(--haze-space-2);
  border-radius: var(--haze-radius-sm);
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
  color: var(--haze-color-primary);
  cursor: pointer;

  &:hover {
    background: var(--haze-color-bg-subtle);
  }

  &:active {
    background: var(--haze-color-bg-muted);
  }
`;

export const nowButton = classnames(nowButtonBase, focusRingVisible);
