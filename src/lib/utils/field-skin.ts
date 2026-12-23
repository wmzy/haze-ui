import { css } from '@linaria/core';

import { focusRingDeclarations, focusRingForcedColors } from './focus-ring-delta';


export const fieldChrome = css`
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-md);
  background: var(--haze-color-bg);
`;

export const focusWithinRing = css`
  &:focus-within {
    border-color: var(--haze-color-primary);
    box-shadow: 0 0 0 3px var(--haze-color-focus-ring);

${focusRingForcedColors}
  }
`;

export const fieldBareInner = css`
  border: none;
  outline: none;
  color: var(--haze-color-text);
  font-family: var(--haze-font-sans);
`;

export const nativeFieldChrome = css`
  display: block;
  width: 100%;
  color: var(--haze-color-text);
  font-family: var(--haze-font-sans);
  line-height: var(--haze-leading-normal);
  transition:
    border-color var(--haze-duration-fast),
    box-shadow var(--haze-duration-fast);

  &::placeholder {
    color: var(--haze-color-text-muted);
  }

  &:hover {
    border-color: var(--haze-color-border-hover);
  }

  &:focus {
    outline: none;
    border-color: var(--haze-color-primary);
    box-shadow: 0 0 0 3px var(--haze-color-focus-ring);
  }

  &:user-invalid {
    border-color: var(--haze-color-danger);
  }

  &:user-invalid:focus {
    box-shadow: 0 0 0 3px var(--haze-color-danger-subtle);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  @media (prefers-contrast: more) {
    border-color: var(--haze-color-text-secondary);

    &:focus {
      border-width: 2px;
      box-shadow: 0 0 0 3px var(--haze-color-primary);
    }
  }

  @media (forced-colors: active) {
    border-color: CanvasText;

    &:focus {
      outline: 2px solid Highlight;
    }

    &:disabled {
      opacity: 1;
      color: GrayText;
    }
  }
`;

export const fieldResizeHandle = css`
  resize: vertical;
`;

export const fieldSizes = {
  sm: css`
    padding: var(--haze-space-1) var(--haze-space-2);
    font-size: var(--haze-text-sm);
  `,
  md: css`
    padding: var(--haze-space-2) var(--haze-space-3);
    font-size: var(--haze-text-sm);
  `,
  lg: css`
    padding: var(--haze-space-3) var(--haze-space-4);
    font-size: var(--haze-text-base);
  `,
} as const;

export const pickerFieldInput = css`
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-md);
  background: var(--haze-color-bg);
  color: var(--haze-color-text);
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
  padding: var(--haze-space-2) var(--haze-space-3);
  transition:
    border-color var(--haze-duration-fast),
    box-shadow var(--haze-duration-fast);

  &:focus {
${focusRingDeclarations}
    border-color: var(--haze-color-primary);
  }
`;

export const pickerFieldInputSm = css`
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-sm);
  background: var(--haze-color-bg);
  color: var(--haze-color-text);
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
  padding: var(--haze-space-1) var(--haze-space-2);
  transition:
    border-color var(--haze-duration-fast),
    box-shadow var(--haze-duration-fast);

  &:focus {
${focusRingDeclarations}
    border-color: var(--haze-color-primary);
  }
`;

export const fieldFocusRing = css`
  &:focus {
${focusRingDeclarations}
    border-color: var(--haze-color-primary);
  }
`;
