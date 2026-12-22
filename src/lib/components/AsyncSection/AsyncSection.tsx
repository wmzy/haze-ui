import type { ReactNode } from 'react';

import { css } from '@linaria/core';

import { useStrings } from '../LocaleProvider';
import {
  calloutBorders,
  calloutColors,
  calloutSurface,
} from '../../utils/callout-skin';
import { quietButton } from '../../utils/quiet-button-skin';
import { SpinnerGlyph, spinAnimation } from '../../utils/spinner-glyph';

type AsyncSectionProps = {
  loading?: boolean;
  error?: unknown;
  onRetry?: () => void;
  loadingText?: string;
  errorText?: string;
  retryText?: string;
  className?: string;
  children: ReactNode;
};

const base = css`
  font-family: var(--haze-font-sans);
  color: var(--haze-color-text);
`;

const placeholder = css`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--haze-space-3);
  padding: var(--haze-space-8) var(--haze-space-4);
  color: var(--haze-color-text-muted);
  font-size: var(--haze-text-sm);
`;

const spinnerBox = css`
  display: inline-flex;
  width: 24px;
  height: 24px;
`;

const errorBoxDelta = css`
  flex-direction: column;
  align-items: flex-start;
  gap: var(--haze-space-4);
  line-height: var(--haze-leading-normal);
`;

const errorMessage = css`
  margin: 0;
  color: var(--haze-color-danger);
`;


export default function AsyncSection({
  loading = false,
  error,
  onRetry,
  loadingText,
  errorText,
  retryText,
  className,
  children,
}: AsyncSectionProps) {
  const strings = useStrings('asyncSection');
  const loadingLabel = loadingText ?? strings.loading;
  const retryLabel = retryText ?? strings.retry;
  if (loading) {
    return (
      <section data-slot='async-section' x-class={[base, className]} aria-busy="true">
        <div data-slot='loading' x-class={[placeholder]} role="status">
          <span data-slot='spinner' x-class={[spinnerBox, spinAnimation]} aria-hidden="true">
            <SpinnerGlyph />
          </span>
          {loadingLabel}
        </div>
      </section>
    );
  }

  if (error !== null && error !== undefined) {
    const message =
      errorText ??
      (error instanceof Error && error.message ? error.message : undefined) ??
      strings.error;
    return (
      <section data-slot='async-section' x-class={[base, className]}>
        <div
          data-slot='error'
          x-class={[
            calloutSurface,
            calloutColors.danger,
            calloutBorders.danger,
            errorBoxDelta,
          ]}
          role="alert"
        >
          <p data-slot='message' x-class={[errorMessage]}>{message}</p>
          {onRetry && (
            <button data-slot='retry-button' type="button" x-class={[quietButton]} onClick={onRetry}>
              {retryLabel}
            </button>
          )}
        </div>
      </section>
    );
  }

  return (
    <section data-slot='async-section' x-class={[base, className]}>
      {children}
    </section>
  );
}

export type { AsyncSectionProps };
