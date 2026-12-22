import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import { css } from '@linaria/core';

import Spinner from '../Spinner/Spinner';

type LoadingOverlayProps = {
  visible?: boolean;
  label?: ReactNode;
  loader?: ReactNode;
  spinnerSize?: 'sm' | 'md' | 'lg';
  children: ReactNode;
} & ComponentPropsWithoutRef<'div'>;

const wrapper = css`
  position: relative;
`;

const veil = css`
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--haze-space-2);
  background: color-mix(in oklab, var(--haze-color-bg) 70%, transparent);
  z-index: var(--haze-overlay-z, var(--haze-z-local-1));

  @media (forced-colors: active) {
    background: Canvas;
  }
`;

const veilLabel = css`
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
  color: var(--haze-color-text-secondary);
`;

const dimmed = css`
  pointer-events: none;
  user-select: none;
  opacity: var(--haze-overlay-dim-opacity, 0.45);

  @media (forced-colors: active) {
    opacity: var(--haze-overlay-dim-opacity, 0.6);
  }
`;

export default function LoadingOverlay({
  visible = false,
  label,
  loader,
  spinnerSize = 'md',
  className,
  children,
  ...rest
}: LoadingOverlayProps) {
  return (
    <div
      data-slot='loading-overlay'
      aria-busy={visible || undefined}
      x-class={[wrapper, className]}
      {...rest}
    >
      <div data-slot='content' x-class={[visible && dimmed]}>
        {children}
      </div>
      {visible && (
        <div data-slot='veil' x-class={[veil]}>
          {loader ?? <Spinner size={spinnerSize} />}
          {label !== undefined && label !== null && (
            <span x-class={[veilLabel]}>{label}</span>
          )}
        </div>
      )}
    </div>
  );
}

export type { LoadingOverlayProps };
