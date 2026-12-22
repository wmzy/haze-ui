import type { ReactNode } from 'react';
import type { ControlOrValue } from 'react-use-control';

import type { AgenticStatus } from '../../utils/agentic-status';

import { css } from '@linaria/core';

import { TimelineDisclosure } from '../../utils/timeline-disclosure';
import {
  itemStacked,
  statusDot,
  statusDotActive,
  statusDotDone,
  statusDotError,
  statusDotPending,
  statusDotRunning,
  statusGlyphs,
  timelineDescription,
  timelineDot,
  timelineLabel,
  timelineList,
  timelineRow,
} from '../../utils/timeline-skin';

type StepStatus = AgenticStatus | 'active';

type StepTimelineProps = {
  children: ReactNode;
  className?: string;
};

type StepTimelineItemProps = {
  label: ReactNode;
  description?: ReactNode;
  status?: StepStatus;
  time?: ReactNode;
  icon?: ReactNode;
  collapsible?: boolean;
  content?: ReactNode;
  open?: ControlOrValue<boolean>;
  onOpenChange?: (open: boolean) => void;
  children?: ReactNode;
  className?: string;
};

const connectorRow = css`
  padding-block-end: var(--haze-space-4);

  &:not(:last-child)::before {
    content: '';
    position: absolute;
    inset-inline-start: calc(var(--haze-space-5) / 2 - 1px);
    top: calc(var(--haze-space-5) + var(--haze-space-1));
    bottom: 0;
    width: 2px;
    background: var(--haze-color-border);
  }
`;


const body = css`
  flex: 1;
  min-width: 0;
  padding-top: 0.0625rem;
`;

const labelRow = css`
  display: flex;
  align-items: baseline;
  gap: var(--haze-space-2);
`;

const timeStyle = css`
  margin-inline-start: auto;
  font-size: var(--haze-text-xs);
  font-weight: var(--haze-weight-normal);
  color: var(--haze-color-text-muted);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
`;

const subSteps = css`
  margin-block-start: var(--haze-space-2);
`;

const markerMap: Record<StepStatus, string> = {
  pending: statusDotPending,
  active: statusDotActive,
  running: statusDotRunning,
  done: statusDotDone,
  error: statusDotError,
};

function StepTimelineItem({
  label,
  description,
  status = 'pending',
  time,
  icon,
  collapsible = false,
  content,
  open: openControl,
  onOpenChange,
  children,
  className,
}: StepTimelineItemProps) {
  const hasPanel = content != null || children != null;
  const expandable = collapsible && hasPanel;

  const glyph =
    icon ??
    (status === 'done' || status === 'error' ? statusGlyphs[status] : undefined);

  const indicator = (
    <div data-slot='dot' x-class={[timelineDot, statusDot, markerMap[status]]}>
      {glyph}
    </div>
  );

  const headerBody = (
    <div data-slot='content' x-class={[body]}>
      <div data-slot='label-row' x-class={[labelRow]}>
        <div data-slot='label' x-class={[timelineLabel]}>{label}</div>
        {time != null && (
          <span data-slot='time' x-class={[timeStyle]}>{time}</span>
        )}
      </div>
      {description && (
        <div data-slot='description' x-class={[timelineDescription]}>{description}</div>
      )}
    </div>
  );

  return (
    <div
      data-slot='item'
      data-status={status}
      x-class={[timelineRow, connectorRow, expandable && itemStacked, className]}
    >
      <TimelineDisclosure
        hasPanel={hasPanel}
        collapsible={collapsible}
        open={openControl}
        onOpenChange={onOpenChange}
        indicator={indicator}
        body={headerBody}
      >
        {content}
        {children != null && (
          <div data-slot='sub-steps' x-class={[subSteps]}>
            <StepTimeline>{children}</StepTimeline>
          </div>
        )}
      </TimelineDisclosure>
    </div>
  );
}

function StepTimeline({ children, className }: StepTimelineProps) {
  return (
    <div data-slot='step-timeline' x-class={[timelineList, className]}>
      {children}
    </div>
  );
}

export default StepTimeline;
export { StepTimelineItem };
export type { StepTimelineProps, StepTimelineItemProps, StepStatus };
