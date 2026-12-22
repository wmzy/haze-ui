import { css } from '@linaria/core';


export type StatusColor =
  | 'default'
  | 'primary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info';

export const statusSubtleColors = {
  default: css`
    background: var(--haze-color-bg-muted);
    color: var(--haze-color-text-secondary);
  `,
  primary: css`
    background: var(--haze-color-primary-subtle);
    color: var(--haze-color-primary);
  `,
  success: css`
    background: var(--haze-color-success-subtle);
    color: var(--haze-color-success);
  `,
  warning: css`
    background: var(--haze-color-warning-subtle);
    color: var(--haze-color-warning);
  `,
  danger: css`
    background: var(--haze-color-danger-subtle);
    color: var(--haze-color-danger);
  `,
  info: css`
    background: var(--haze-color-info-subtle);
    color: var(--haze-color-info);
  `,
} as const;

export const statusLiveRoles = {
  default: 'status',
  primary: 'status',
  success: 'status',
  warning: 'status',
  danger: 'alert',
  info: 'status',
} as const;

export const dismissBtn = css`
  appearance: none;
  border: none;
  background: transparent;
  color: inherit;
  cursor: pointer;
  padding: 0;
  font-size: var(--haze-text-lg);
  line-height: 1;
  opacity: 0.6;
  transition: opacity var(--haze-duration-fast);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: var(--haze-space-6);
  min-height: var(--haze-space-6);

  &:hover {
    opacity: 1;
  }

  &:focus-visible {
    outline: none;
    box-shadow: 0 0 0 3px var(--haze-color-focus-ring);
    border-radius: var(--haze-radius-sm);
  }

  @media (forced-colors: active) {
    &:focus-visible {
      outline: 2px solid Highlight;
    }
  }
`;
