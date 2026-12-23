import { css } from '@linaria/core';


export const panelSurface = css`
  box-sizing: border-box;
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-lg);
  background: var(--haze-color-bg);
  color: var(--haze-color-text);
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
  box-shadow: var(--haze-shadow-lg);

  @media (prefers-contrast: more) {
    border-color: var(--haze-color-text-secondary);
  }

  @media (forced-colors: active) {
    border-color: CanvasText;
  }
`;

export const panelSurfaceBare = css`
  box-sizing: border-box;
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-lg);
  background: var(--haze-color-bg);
  box-shadow: var(--haze-shadow-lg);

  @media (prefers-contrast: more) {
    border-color: var(--haze-color-text-secondary);
  }

  @media (forced-colors: active) {
    border-color: CanvasText;
  }
`;

export const panelSurfaceLifted = css`
  box-sizing: border-box;
  border: none;
  border-radius: var(--haze-dialog-radius, var(--haze-radius-xl));
  background: var(--haze-color-bg);
  color: var(--haze-color-text);
  font-family: var(--haze-font-sans);
  box-shadow: var(--haze-shadow-xl);

  &:focus-visible {
    outline: none;
    box-shadow:
      var(--haze-shadow-xl),
      0 0 0 3px var(--haze-color-focus-ring);
  }

  @media (forced-colors: active) {
    border: 1px solid CanvasText;

    &:focus-visible {
      outline: 2px solid Highlight;
      outline-offset: -2px;
    }
  }
`;

export const popoverPanelHidden = css`
  &[popover]:not(:popover-open) {
    display: none;
  }
`;

export const floatingPairHost = css`
  position: relative;
  display: inline-flex;
`;
