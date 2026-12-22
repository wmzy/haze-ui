import type { ErrorInfo, ReactNode } from 'react';

import { Component } from 'react';
import { css } from '@linaria/core';

import { useStrings } from '../LocaleProvider';
import { calloutBorders, calloutColors, calloutSurface } from '../../utils/callout-skin';
import { quietButton } from '../../utils/quiet-button-skin';

type FallbackRenderArgs = {
  error: Error;
  info?: ErrorInfo;
  resetErrorBoundary: () => void;
};

type ErrorBoundaryProps = {
  children: ReactNode;
  fallback?: ReactNode | ((args: FallbackRenderArgs) => ReactNode);
  onError?: (error: Error, info: ErrorInfo) => void;
  resetKeys?: readonly unknown[];
  onResetKeysChange?: (
    prev: readonly unknown[] | undefined,
    next: readonly unknown[] | undefined,
  ) => void;
  className?: string;
};

type ErrorBoundaryState = {
  error: Error | undefined;
  info: ErrorInfo | undefined;
};

function resetKeysChanged(
  prev: readonly unknown[] | undefined,
  next: readonly unknown[] | undefined,
): boolean {
  if (prev === next) return false;
  if (prev === undefined || next === undefined) return true;
  if (prev.length !== next.length) return true;
  return next.some((key, index) => !Object.is(key, prev[index]));
}

const fallbackLayout = css`
  flex-direction: column;
  align-items: flex-start;
  gap: var(--haze-space-3);
  line-height: var(--haze-leading-normal);
`;

const fallbackTitle = css`
  margin: 0;
  color: var(--haze-color-danger);
  font-weight: var(--haze-weight-semibold);
`;

const fallbackMessage = css`
  margin: 0;
  color: var(--haze-color-danger);
  font-family: var(--haze-font-mono);
  font-size: var(--haze-text-xs);
  overflow-wrap: anywhere;
`;

function DefaultFallback({
  error,
  className,
  onReset,
}: {
  error: Error;
  className?: string;
  onReset: () => void;
}) {
  const strings = useStrings('errorBoundary');
  return (
    <div
      x-class={[
        calloutSurface,
        calloutColors.danger,
        calloutBorders.danger,
        fallbackLayout,
        className,
      ]}
      role="alert"
      data-slot="fallback"
    >
      <p x-class={fallbackTitle} data-slot="title">
        {strings.title}
      </p>
      {error.message !== '' && (
        <p x-class={fallbackMessage} data-slot="description">
          {error.message}
        </p>
      )}
      <button
        x-class={quietButton}
        type="button"
        data-slot="retry-button"
        onClick={onReset}
      >
        {strings.reset}
      </button>
    </div>
  );
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: undefined, info: undefined };

  static getDerivedStateFromError(
    error: Error,
  ): Partial<ErrorBoundaryState> {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    const { onError } = this.props;
    onError?.(error, info);
    this.setState({ info });
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps): void {
    if (this.state.error === undefined) return;
    const { resetKeys: next, onResetKeysChange } = this.props;
    const { resetKeys: prev } = prevProps;
    if (!resetKeysChanged(prev, next)) return;
    onResetKeysChange?.(prev, next);
    this.resetErrorBoundary();
  }

  readonly resetErrorBoundary = (): void => {
    this.setState({ error: undefined, info: undefined });
  };

  render(): ReactNode {
    const { error, info } = this.state;
    if (error === undefined) return this.props.children;

    const { fallback, className } = this.props;
    if (typeof fallback === 'function') {
      return fallback({
        error,
        info,
        resetErrorBoundary: this.resetErrorBoundary,
      });
    }
    if (fallback !== undefined) return fallback;
    return (
      <DefaultFallback
        error={error}
        className={className}
        onReset={this.resetErrorBoundary}
      />
    );
  }
}

export default ErrorBoundary;
export type { ErrorBoundaryProps, FallbackRenderArgs };
