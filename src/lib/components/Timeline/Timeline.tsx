import type { ReactNode } from 'react';

import { css } from '@linaria/core';

import { statusSolidColors } from '../../utils/status-solid-skin';
import {
  timelineDescription,
  timelineDot,
  timelineLabel,
  timelineList,
  timelineRow,
} from '../../utils/timeline-skin';

type TimelineProps = {
  children: ReactNode;
  className?: string;
};

export function Timeline({ children, className }: TimelineProps) {
  return (
    <div data-slot="timeline" x-class={[timelineList, className]} role="list">
      {children}
    </div>
  );
}

type TimelineColor = 'primary' | 'success' | 'warning' | 'danger' | 'default';

type TimelineItemProps = {
  title: string;
  description?: string;
  time?: string;
  color?: TimelineColor;
  className?: string;
};

const itemEnd = css`
  padding-block-end: var(--haze-space-6);
`;

const dotWrapper = css`
  display: flex;
  flex-direction: column;
  align-items: center;
  flex-shrink: 0;
`;

const dotStyle = css`
  width: var(--haze-space-3);
  height: var(--haze-space-3);
  background: var(--haze-color-border);
`;

const dotColors: Partial<Record<TimelineColor, string>> = {
  primary: statusSolidColors.primary,
  success: statusSolidColors.success,
  warning: statusSolidColors.warning,
  danger: statusSolidColors.danger,
};

const line = css`
  flex: 1;
  width: calc(var(--haze-space-1) / 2);
  background: var(--haze-color-border);
  margin-top: var(--haze-space-1);
`;

const content = css`
  flex: 1;
  min-width: 0;
`;

export function TimelineItem({
  title,
  description,
  time,
  color = 'default',
  className,
}: TimelineItemProps) {
  return (
    <div data-slot="item" x-class={[timelineRow, itemEnd, className]} role="listitem">
      <div data-slot="separator" x-class={[dotWrapper]}>
        <div data-slot="dot" x-class={[timelineDot, dotStyle, dotColors[color]]} />
        <div data-slot="line" x-class={[line]} />
      </div>
      <div data-slot="content" x-class={[content]}>
        <div data-slot="title" x-class={[timelineLabel]}>{title}</div>
        {description && <div data-slot="description" x-class={[timelineDescription]}>{description}</div>}
        {time && <div data-slot="time" x-class={[timelineDescription]}>{time}</div>}
      </div>
    </div>
  );
}

export type { TimelineProps, TimelineItemProps };
