import { css } from '@linaria/core';

import { ghostVariant, solidVariant } from '../../utils/button-variant-skin';
import { gridCollapse, gridCollapseChild } from '../../utils/grid-collapse-skin';


export const fab = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--haze-space-1);
  min-width: var(--haze-float-button-size, 2.5rem);
  height: var(--haze-float-button-size, 2.5rem);
  padding-inline: var(--haze-space-3);
  border: 1px solid transparent;
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
  font-weight: var(--haze-weight-medium);
  line-height: var(--haze-leading-tight);
  cursor: pointer;
  user-select: none;
  text-decoration: none;
  box-shadow: var(--haze-shadow-lg);
  transition:
    background var(--haze-duration-fast),
    color var(--haze-duration-fast),
    border-color var(--haze-duration-fast),
    box-shadow var(--haze-duration-fast);

  &:hover {
    box-shadow: var(--haze-shadow-xl);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    pointer-events: none;
  }

  &[aria-disabled='true'] {
    opacity: 0.5;
    cursor: not-allowed;
    pointer-events: none;
  }
`;

export const shapes = {
  circle: css`
    border-radius: var(--haze-radius-full);
  `,
  square: css`
    border-radius: var(--haze-float-button-radius, var(--haze-radius-lg));
  `,
} as const;

const ghostShadowless = css`
  box-shadow: none;
`;

export const variants = {
  solid: solidVariant,
  outline: css`
    background: var(--haze-color-bg);
    color: var(--haze-color-text);

    &:hover {
      border-color: var(--haze-color-border-hover);
      background: var(--haze-color-bg-subtle);
    }

    &:active {
      background: var(--haze-color-bg-muted);
    }
  `,
  ghost: `${ghostVariant} ${ghostShadowless}`,
} as const;

export const anchored = css`
  position: fixed;
  inset-block-end: calc(
    var(--haze-float-button-offset, var(--haze-space-6)) + env(safe-area-inset-bottom, 0px)
  );
  inset-inline-end: var(--haze-float-button-offset, var(--haze-space-6));
`;

export const groupAnchor = css`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--haze-space-3);
`;

export const menuList = css`
  ${gridCollapse('var(--haze-ease)')}

  & > * {
    ${gridCollapseChild}
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--haze-space-3);

    & > * {
      transition:
        transform var(--haze-duration-normal) var(--haze-ease),
        opacity var(--haze-duration-fast) linear;
    }
  }

  &[data-state='closed'] > * > * {
    opacity: 0;
    transform: translateY(30%) scale(0.4);
  }
`;

export const iconBox = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: transform var(--haze-duration-normal) var(--haze-ease);

  & > svg {
    width: 1.25rem;
    height: 1.25rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
`;

export const iconOpen = css`
  transform: rotate(45deg);
`;

export const descBox = css`
  white-space: nowrap;
`;
