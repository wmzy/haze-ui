import {css} from '@linaria/core';

import { ghostVariant, solidVariant } from '../../utils/button-variant-skin';


export const base = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--haze-space-2);
  border: 1px solid transparent;
  border-radius: var(--haze-button-radius, var(--haze-radius-md));
  font-family: var(--haze-font-sans);
  font-weight: var(--haze-weight-medium);
  line-height: var(--haze-leading-tight);
  cursor: pointer;
  transition:
    background var(--haze-duration-fast),
    color var(--haze-duration-fast),
    border-color var(--haze-duration-fast),
    box-shadow var(--haze-duration-fast);
  user-select: none;

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    pointer-events: none;
  }

  @media (pointer: coarse) {
    min-block-size: var(--haze-space-10);
    min-inline-size: var(--haze-space-10);
  }

  @media (prefers-contrast: more) {
    border-color: var(--haze-color-text-secondary);
  }

  @media (forced-colors: active) {
    border-color: ButtonText;

    &:focus-visible {
      outline-offset: 2px;
    }

    &:disabled {
      opacity: 1;
      color: GrayText;
    }
  }
`;

export const variants = {
  solid: solidVariant,
  outline: css`
    background: transparent;
    border-color: var(--haze-color-border);
    color: var(--haze-color-text);

    &:hover {
      border-color: var(--haze-color-border-hover);
      background: var(--haze-color-bg-subtle);
    }

    &:active {
      background: var(--haze-color-bg-muted);
    }
  `,
  ghost: ghostVariant,
} as const;

export const sizeSm = css`
  height: var(--haze-button-height-sm, auto);
  padding: var(--haze-space-1) var(--haze-space-3);
  font-size: var(--haze-button-font-size-sm, var(--haze-text-sm));
`;

export const sizeMd = css`
  height: var(--haze-button-height-md, auto);
  padding: var(--haze-space-2) var(--haze-space-4);
  font-size: var(--haze-button-font-size-md, var(--haze-text-sm));
`;

export const sizeLg = css`
  height: var(--haze-button-height-lg, auto);
  padding: var(--haze-space-3) var(--haze-space-6);
  font-size: var(--haze-button-font-size-lg, var(--haze-text-base));
`;

const squareSm = css`
  height: var(--haze-button-height-sm, auto);
  padding: var(--haze-space-1);
  font-size: var(--haze-button-font-size-sm, var(--haze-text-sm));
`;

const squareMd = css`
  height: var(--haze-button-height-md, auto);
  padding: var(--haze-space-2);
  font-size: var(--haze-button-font-size-md, var(--haze-text-sm));
`;

const squareLg = css`
  height: var(--haze-button-height-lg, auto);
  padding: var(--haze-space-3);
  font-size: var(--haze-button-font-size-lg, var(--haze-text-base));
`;

export const sizes = {
  sm: sizeSm,
  md: sizeMd,
  lg: sizeLg,
} as const;

export const squareSizes = {
  sm: squareSm,
  md: squareMd,
  lg: squareLg,
} as const;

export const label = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: inherit;
`;

export const link = css`
  text-decoration: none;

  &[aria-disabled='true'] {
    opacity: 0.5;
    cursor: not-allowed;
    pointer-events: none;
  }

  &[aria-busy='true'] {
    opacity: 1;
    cursor: progress;
  }

  @media (forced-colors: active) {
    &[aria-disabled='true'] {
      opacity: 1;
      color: GrayText;
    }
  }
`;

export const loading = css`
  display: inline-grid;
  cursor: progress;

  & > [data-slot='label'],
  & > [data-slot='indicator'] {
    grid-area: 1 / 1;
  }

  & > [data-slot='label'] {
    color: transparent;
  }

  & > [data-slot='indicator'] {
    place-self: center;
    pointer-events: none;
  }

  & > [data-slot='indicator'] svg path {
    stroke: currentColor;
  }

  & > [data-slot='indicator'] svg circle {
    stroke: currentColor;
    opacity: 0.3;
  }

  &:disabled {
    opacity: 1;
  }

  @media (forced-colors: active) {
    & > [data-slot='label'] {
      color: GrayText;
    }

    & > [data-slot='indicator'] svg path {
      stroke: ButtonText;
    }

    & > [data-slot='indicator'] svg circle {
      stroke: GrayText;
      opacity: 1;
    }
  }
`;
