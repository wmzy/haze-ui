import { css } from '@linaria/core';

import { focusRingDeclarations } from '../../utils/focus-ring-delta';

export const panelDeltas = css`
  width: 240px;
  padding: var(--haze-space-3);
`;

export const panelContent = css`
  display: flex;
  flex-direction: column;
  gap: var(--haze-space-3);
`;

export const svArea = css`
  position: relative;
  height: 164px;
  border-radius: var(--haze-radius-md);
  outline: none;
  cursor: crosshair;
  touch-action: none;
`;

const thumbRing = `
  width: var(--haze-space-3);
  height: var(--haze-space-3);
  border: 2px solid #fff;
  border-radius: var(--haze-radius-full);
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.3);
  transform: translate(-50%, -50%);
  pointer-events: none;
`;

export const svThumb = css`
  position: absolute;
${thumbRing}`;

export const track = css`
  position: relative;
  height: var(--haze-space-3);
  border-radius: var(--haze-radius-full);
  outline: none;
  cursor: pointer;
  touch-action: none;
`;

export const hueTrack = css`
  background: linear-gradient(
    to right,
    hsl(0, 100%, 50%),
    hsl(60, 100%, 50%),
    hsl(120, 100%, 50%),
    hsl(180, 100%, 50%),
    hsl(240, 100%, 50%),
    hsl(300, 100%, 50%),
    hsl(360, 100%, 50%)
  );
`;

export const checkerboard = css`
  background: repeating-conic-gradient(
      var(--haze-color-border) 0% 25%,
      var(--haze-color-bg) 0% 50%
    )
    0 0 / var(--haze-space-2) var(--haze-space-2);
`;

export const trackFill = css`
  position: absolute;
  inset: 0;
  border-radius: inherit;
`;

export const trackThumb = css`
  position: absolute;
  top: 50%;
${thumbRing}`;

export const valueInput = css`
  width: 100%;
  height: var(--haze-space-8);
  padding: 0 var(--haze-space-2);
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-md);
  background: var(--haze-color-bg);
  color: var(--haze-color-text);
  font-family: var(--haze-font-mono);
  font-size: var(--haze-text-sm);
  transition: border-color var(--haze-duration-fast), box-shadow var(--haze-duration-fast);
  box-sizing: border-box;

  &:focus {
${focusRingDeclarations}
    border-color: var(--haze-color-primary);
  }
`;

export const groupLabel = css`
  font-size: var(--haze-text-xs);
  color: var(--haze-color-text-muted);
`;

export const swatchRow = css`
  display: flex;
  flex-wrap: wrap;
  gap: var(--haze-space-2);
`;

export const swatchBtn = css`
  position: relative;
  width: var(--haze-space-5);
  height: var(--haze-space-5);
  padding: 0;
  border: none;
  border-radius: var(--haze-radius-sm);
  overflow: hidden;
  cursor: pointer;
  transition: transform var(--haze-duration-fast);

  &:hover {
    transform: scale(1.12);
  }
`;

export const swatchFill = css`
  position: absolute;
  inset: 0;
`;

export const swatchActive = css`
  box-shadow: 0 0 0 2px var(--haze-color-bg), 0 0 0 4px var(--haze-color-primary);
`;


export const modeToggle = css`
  display: flex;
  gap: var(--haze-space-1);
  padding: var(--haze-space-1);
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-md);
  background: var(--haze-color-bg-muted);
`;

export const modeBtn = css`
  flex: 1;
  height: var(--haze-space-6);
  padding: 0;
  border: none;
  border-radius: var(--haze-radius-sm);
  background: transparent;
  color: var(--haze-color-text-secondary);
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-xs);
  font-weight: var(--haze-weight-medium);
  cursor: pointer;
  transition: background var(--haze-duration-fast), color var(--haze-duration-fast);

  &[aria-pressed='true'] {
    background: var(--haze-color-bg);
    color: var(--haze-color-text);
    box-shadow: var(--haze-shadow-sm);
  }
`;

export const gradientPreview = css`
  height: var(--haze-space-6);
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-md);
`;

export const angleRow = css`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--haze-space-2);
  font-size: var(--haze-text-xs);
  color: var(--haze-color-text-secondary);
`;

export const numberInput = css`
  width: var(--haze-space-12);
  height: var(--haze-space-6);
  padding: 0 var(--haze-space-1);
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-md);
  background: var(--haze-color-bg);
  color: var(--haze-color-text);
  font-family: var(--haze-font-mono);
  font-size: var(--haze-text-xs);
  box-sizing: border-box;

  &:focus {
${focusRingDeclarations}
    border-color: var(--haze-color-primary);
  }
`;

export const stopsList = css`
  display: flex;
  flex-direction: column;
  gap: var(--haze-space-1);
`;

export const stopRow = css`
  display: flex;
  align-items: center;
  gap: var(--haze-space-1);
`;

export const stopSwatchBtn = css`
  position: relative;
  width: var(--haze-space-5);
  height: var(--haze-space-5);
  padding: 0;
  border: none;
  border-radius: var(--haze-radius-sm);
  overflow: hidden;
  cursor: pointer;
`;

export const stopSwatchActive = css`
  box-shadow: 0 0 0 2px var(--haze-color-bg), 0 0 0 4px var(--haze-color-primary);
`;

export const stopRemoveBtn = css`
  width: var(--haze-space-5);
  height: var(--haze-space-5);
  padding: 0;
  border: none;
  border-radius: var(--haze-radius-sm);
  background: transparent;
  color: var(--haze-color-text-muted);
  font-size: var(--haze-text-sm);
  line-height: 1;
  cursor: pointer;

  &:hover:not(:disabled) {
    background: var(--haze-color-bg-muted);
    color: var(--haze-color-text);
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.4;
  }
`;

export const addStopBtn = css`
  height: var(--haze-space-6);
  border: 1px dashed var(--haze-color-border);
  border-radius: var(--haze-radius-md);
  background: transparent;
  color: var(--haze-color-text-secondary);
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-xs);
  cursor: pointer;

  &:hover {
    border-color: var(--haze-color-border-hover);
    color: var(--haze-color-text);
  }
`;

export const gradientSwatch = css`
  display: block;
  width: 100%;
  height: var(--haze-space-6);
  padding: 0;
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-md);
  cursor: pointer;
  transition: transform var(--haze-duration-fast);

  &:hover {
    transform: scale(1.02);
  }
`;

export const trigger = css`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--haze-space-10);
  height: var(--haze-space-8);
  padding: 0;
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-md);
  background: var(--haze-color-bg);
  cursor: pointer;
  overflow: hidden;
  transition: border-color var(--haze-duration-fast);

  &:hover {
    border-color: var(--haze-color-border-hover);
  }
`;
