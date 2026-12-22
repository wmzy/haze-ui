import type { ComponentPropsWithoutRef, ComponentType, ReactNode } from 'react';
import type { ControlOrValue } from 'react-use-control';

import type { AgenticStatus } from '../../utils/agentic-status';

import { css } from '@linaria/core';
import { useEffect, useRef, useState } from 'react';

import { usePrevious } from '../../hooks/usePrevious';

import { useStrings } from '../LocaleProvider';
import { srOnly } from '../../utils/sr-only';
import { agenticStatusLabel } from '../../utils/agentic-status';
import { TimelineDisclosure } from '../../utils/timeline-disclosure';
import {
  disclosureMonoBody,
  itemStacked,
  statusDot,
  statusDotDone,
  statusDotError,
  statusDotPending,
  statusDotRunning,
  statusGlyphs,
  timelineLabel,
  timelineList,
} from '../../utils/timeline-skin';


type TraceStatus = AgenticStatus;

type TraceProps = {
  children: ReactNode;
  className?: string;
} & Omit<ComponentPropsWithoutRef<'div'>, 'children'>;

type TraceItemProps = {
  title: ReactNode;
  status?: TraceStatus;
  icon?: ComponentType;
  details?: ReactNode;
  open?: ControlOrValue<boolean>;
  onOpenChange?: (open: boolean) => void;
  className?: string;
} & Omit<ComponentPropsWithoutRef<'div'>, 'children' | 'title'>;

type TraceDetailsProps = {
  children: ReactNode;
  className?: string;
} & Omit<ComponentPropsWithoutRef<'div'>, 'children'>;

const item = css`
  padding-block: var(--haze-space-2);

  &:first-child {
    padding-block-start: 0;
  }

  &:not(:last-child) {
    border-block-end: 1px solid var(--haze-color-border);
  }
`;

const itemRow = css`
  display: flex;
  align-items: flex-start;
  gap: var(--haze-space-3);
`;

const markerMap: Record<TraceStatus, string> = {
  pending: statusDotPending,
  running: statusDotRunning,
  done: statusDotDone,
  error: statusDotError,
};

export function TraceItem({
  title,
  status = 'pending',
  icon: Icon,
  details,
  open: openControl,
  onOpenChange,
  className,
  ...rest
}: TraceItemProps) {
  const strings = useStrings('toolCallCard');
  const expandable = details != null;

  const [announced, setAnnounced] = useState('');
  const prevStatus = usePrevious(status);
  const titleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prevStatus === undefined || prevStatus === status) return;
    const titleText = titleRef.current?.textContent.trim();
    const word = agenticStatusLabel(status, strings);
    setAnnounced(titleText ? `${titleText}: ${word}` : word);
  }, [status, prevStatus, strings]);

  const indicator = (
    <span
      data-slot='indicator'
      aria-hidden='true'
      x-class={[statusDot, markerMap[status]]}
    >
      {Icon ? <Icon /> : statusGlyphs[status]}
    </span>
  );

  const titleNode = (
    <div data-slot='title' x-class={[timelineLabel]} ref={titleRef}>
      {title}
    </div>
  );

  return (
    <div
      data-slot='item'
      data-status={status}
      x-class={[item, expandable ? itemStacked : itemRow, className]}
      {...rest}
    >
      <span data-slot='live-region' role='status' x-class={[srOnly]}>
        {announced}
      </span>
      <TimelineDisclosure
        hasPanel={expandable}
        open={openControl}
        onOpenChange={onOpenChange}
        indicator={indicator}
        body={titleNode}
      >
        {details}
      </TimelineDisclosure>
    </div>
  );
}

export function TraceDetails({ children, className, ...rest }: TraceDetailsProps) {
  return (
    <div data-slot='details' x-class={[disclosureMonoBody, className]} {...rest}>
      {children}
    </div>
  );
}

export default function Trace({ children, className, ...rest }: TraceProps) {
  return (
    <div data-slot='trace' x-class={[timelineList, className]} {...rest}>
      {children}
    </div>
  );
}

export type { TraceProps, TraceItemProps, TraceDetailsProps, TraceStatus };
