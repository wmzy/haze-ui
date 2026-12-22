import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import { css } from '@linaria/core';

import { quietIconButton } from '../../utils/quiet-button-skin';
import {
  statusDot,
  statusDotError,
  statusDotPending,
  timelineDescription,
  timelineLabel,
} from '../../utils/timeline-skin';
import Spinner from '../Spinner/Spinner';

type QueueStatus = 'queued' | 'sending' | 'failed';

type QueueProps = {
  children: ReactNode;
  className?: string;
} & Omit<ComponentPropsWithoutRef<'ul'>, 'children'>;

type QueueItemProps = {
  title: ReactNode;
  description?: ReactNode;
  status?: QueueStatus;
  onRemove?: () => void;
  removeLabel?: string;
  className?: string;
} & Omit<ComponentPropsWithoutRef<'li'>, 'children' | 'title'>;

const list = css`
  display: flex;
  flex-direction: column;
  gap: var(--haze-space-2);
  margin: 0;
  padding: 0;
  list-style: none;
  font-family: var(--haze-font-sans);
`;

const item = css`
  display: flex;
  align-items: flex-start;
  gap: var(--haze-space-3);
  padding: var(--haze-space-2) var(--haze-space-3);
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-md);
  background: var(--haze-color-bg);
`;

const itemFailed = css`
  border-color: var(--haze-color-danger);
`;

const indicatorNudge = css`
  margin-top: 0.0625rem;
`;

const indicatorSending = css`
  &[data-slot='queue-indicator'] {
    width: var(--haze-space-4);
    height: var(--haze-space-4);
  }
`;

const indicatorMap: Record<QueueStatus, string> = {
  queued: statusDotPending,
  sending: indicatorSending,
  failed: statusDotError,
};

const body = css`
  flex: 1;
  min-width: 0;
`;

const removeBtn = css`
  flex-shrink: 0;
  width: 1.25rem;
  height: 1.25rem;
  margin-top: 0.0625rem;
  padding: 0;
  border-radius: var(--haze-radius-sm);
  font-size: var(--haze-text-md);
  line-height: 1;

  @media (forced-colors: active) {
    &:focus-visible {
      background: Highlight;
      color: HighlightText;
    }
  }
`;

function QueueItem({
  title,
  description,
  status = 'queued',
  onRemove,
  removeLabel,
  className,
  ...rest
}: QueueItemProps) {
  return (
    <li
      data-slot='queue-item'
      x-class={[item, status === 'failed' && itemFailed, className]}
      {...rest}
    >
      <span
        data-slot='queue-indicator'
        aria-hidden={status === 'sending' ? undefined : true}
        x-class={[statusDot, indicatorNudge, indicatorMap[status]]}
      >
        {status === 'sending' && <Spinner size='sm' />}
        {status === 'failed' && '!'}
      </span>
      <div data-slot='queue-body' x-class={body}>
        <div data-slot='queue-title' x-class={timelineLabel}>
          {title}
        </div>
        {description !== undefined && (
          <div data-slot='queue-description' x-class={timelineDescription}>
            {description}
          </div>
        )}
      </div>
      {onRemove !== undefined && (
        <button
          type='button'
          data-slot='queue-remove-button'
          aria-label={removeLabel}
          onClick={onRemove}
          x-class={[quietIconButton, removeBtn]}
        >
          ×
        </button>
      )}
    </li>
  );
}

function Queue({ children, className, ...rest }: QueueProps) {
  return (
    <ul data-slot='queue' x-class={[list, className]} {...rest}>
      {children}
    </ul>
  );
}

export default Queue;
export { QueueItem };
export type { QueueProps, QueueItemProps, QueueStatus };
