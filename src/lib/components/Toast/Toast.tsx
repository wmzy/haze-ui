import type { ComponentPropsWithRef, ReactNode } from 'react';
import type { ToastAction } from './ToastContext';

import { css } from '@linaria/core';
import { useCallback, useEffect, useRef } from 'react';

import { calloutBorders } from '../../utils/callout-skin';
import { dismissBtn, statusLiveRoles } from '../../utils/status-skin';
import { SpinnerGlyph, spinAnimation } from '../../utils/spinner-glyph';
import { usePausableTimeout } from '../../utils/use-pausable-timeout';

import { useStrings } from '../LocaleProvider';

type ToastClassNames = {
  viewport?: string;
  item?: string;
  content?: string;
  action?: string;
  title?: string;
  close?: string;
};

type ToastProps = {
  variant?: 'info' | 'success' | 'warning' | 'danger' | 'loading';
  action?: ToastAction;
  title?: ReactNode;
  onClose: () => void;
  duration: number;
  children: ReactNode;
  classNames?: ToastClassNames;
} & Omit<ComponentPropsWithRef<'div'>, 'children' | 'onClose' | 'title'>;

const base = css`
  display: flex;
  align-items: flex-start;
  gap: var(--haze-space-3);
  padding: var(--haze-space-3) var(--haze-space-4);
  border-radius: var(--haze-radius-md);
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
  line-height: var(--haze-leading-normal);
  box-shadow: var(--haze-shadow-lg);
  pointer-events: auto;
  opacity: 1;
  transform: translateY(0);
  transition:
    opacity var(--haze-duration-fast) var(--haze-ease),
    transform var(--haze-duration-fast) var(--haze-ease);

  &[data-state='open'] {
    animation: toastIn var(--haze-duration-normal) var(--haze-ease);
  }

  &[data-state='closed'] {
    opacity: 0;
    transform: translateY(-8px);
    animation: toastOut var(--haze-duration-fast) var(--haze-ease);
  }

  @starting-style {
    &[data-state='open'] {
      opacity: 0;
      transform: translateY(8px);
    }
  }

  @keyframes toastIn {
    from {
      opacity: 0;
      transform: translateY(8px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @keyframes toastOut {
    to {
      opacity: 0;
      transform: translateY(-8px);
    }
  }
`;

const variants = {
  info: css`
    background: var(--haze-color-bg);
    color: var(--haze-color-text);
  `,
  success: css`
    background: var(--haze-color-success-subtle);
    color: var(--haze-color-text);
  `,
  warning: css`
    background: var(--haze-color-warning-subtle);
    color: var(--haze-color-text);
  `,
  danger: css`
    background: var(--haze-color-danger-subtle);
    color: var(--haze-color-text);
  `,
  loading: css`
    background: var(--haze-color-bg);
    color: var(--haze-color-text);
  `,
} as const;

const toastBorders = {
  info: calloutBorders.default,
  success: calloutBorders.success,
  warning: calloutBorders.warning,
  danger: calloutBorders.danger,
  loading: calloutBorders.default,
} as const;

const liveRoles = {
  ...statusLiveRoles,
  loading: 'status',
} as const;

const contentStyle = css`
  flex: 1;
`;

const spinnerIcon = css`
  flex-shrink: 0;
  width: var(--haze-text-base);
  height: var(--haze-text-base);
`;

const titleStyle = css`
  font-weight: var(--haze-weight-medium);
`;

const descriptionStyle = css`
  color: var(--haze-color-text-secondary);
`;

const actionBtn = css`
  appearance: none;
  border: none;
  background: transparent;
  cursor: pointer;
  padding: 0;
  font-family: inherit;
  font-size: inherit;
  font-weight: var(--haze-weight-medium);
  line-height: inherit;
  color: inherit;
  text-decoration: underline;
  text-underline-offset: calc(var(--haze-space-1) / 2);
  align-self: center;
  transition: color var(--haze-duration-fast);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 24px;
  min-height: 24px;

  &:hover {
    color: var(--haze-color-primary);
  }

  &:active {
    color: var(--haze-color-primary-active);
  }

  &:focus-visible {
    outline: 2px solid var(--haze-color-focus-ring);
    outline-offset: 2px;
  }
`;

function runToastAction(action: ToastAction, onClose: () => void) {
  action.onClick();
  if (action.close !== false) onClose();
}

export default function Toast({
  variant = 'info',
  action,
  title,
  onClose,
  duration,
  children,
  classNames,
  className,
  ...rest
}: ToastProps) {
  const strings = useStrings('toast');
  const hoveredRef = useRef(false);
  const focusedRef = useRef(false);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const { pause: pauseTimer, resume: resumeTimer } = usePausableTimeout({
    delay: duration,
    onFire: () => onCloseRef.current(),
    enabled: duration > 0,
  });

  const syncPaused = useCallback(() => {
    if (hoveredRef.current || focusedRef.current) {
      pauseTimer();
    } else {
      resumeTimer();
    }
  }, [pauseTimer, resumeTimer]);

  return (
    <div
      role={liveRoles[variant]}
      data-slot='toast'
      x-class={[base, variants[variant], toastBorders[variant], className, classNames?.item]}
      onPointerEnter={() => {
        hoveredRef.current = true;
        syncPaused();
      }}
      onPointerLeave={() => {
        hoveredRef.current = false;
        syncPaused();
      }}
      onFocus={() => {
        focusedRef.current = true;
        syncPaused();
      }}
      onBlur={() => {
        focusedRef.current = false;
        syncPaused();
      }}
      {...rest}
    >
      {variant === 'loading' && (
        <SpinnerGlyph
          data-slot='icon'
          x-class={[spinAnimation, spinnerIcon]}
        />
      )}
      <div data-slot='content' x-class={[contentStyle, classNames?.content]}>
        {title === undefined ? (
          children
        ) : (
          <>
            <div data-slot='title' x-class={[titleStyle, classNames?.title]}>{title}</div>
            <div data-slot='description' x-class={descriptionStyle}>{children}</div>
          </>
        )}
      </div>
      {action !== undefined && (
        <button
          type='button'
          data-slot='action'
          x-class={[actionBtn, classNames?.action]}
          onClick={() => runToastAction(action, onCloseRef.current)}
        >
          {action.label}
        </button>
      )}
      <button
        type='button'
        data-slot='close'
        x-class={[dismissBtn, classNames?.close]}
        aria-label={strings.close}
        onClick={onClose}
      >
        ×
      </button>
    </div>
  );
}

export type { ToastProps, ToastClassNames };
