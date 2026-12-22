import type { ComponentPropsWithoutRef, ReactNode, Ref } from 'react';
import type { ControlOrValue } from 'react-use-control';

import { css } from '@linaria/core';
import { useId, useRef } from 'react';
import { useControl } from 'react-use-control';

import { Bell } from '../../icons';
import { classnames } from '../../utils/classnames';
import { FloatingPanel } from '../../utils/floating';
import { useMenuPanel } from '../../utils/menu-panel';
import { panelSurface, popoverPanelHidden } from '../../utils/panel-skin';
import { quietIconButton } from '../../utils/quiet-button-skin';
import { statusSubtleColors } from '../../utils/status-skin';
import { Badge } from '../Badge';
import { mergeClassNames, useConfigDefaults } from '../ConfigProvider/useConfigDefaults';
import { Icon } from '../Icon';
import { useStrings } from '../LocaleProvider';
import { formatString } from '../LocaleProvider/locale';


type NotificationCenterSeverity = 'info' | 'success' | 'warning' | 'danger';

type NotificationCenterKind = 'task' | 'agent' | 'system';

type NotificationCenterItem = {
  key: string;
  title: ReactNode;
  description?: ReactNode;
  timestamp?: ReactNode;
  severity?: NotificationCenterSeverity;
  kind?: NotificationCenterKind;
  read?: boolean;
};

type NotificationCenterClassNames = {
  root?: string;
  trigger?: string;
  badge?: string;
  panel?: string;
  header?: string;
  title?: string;
  list?: string;
  item?: string;
  itemIcon?: string;
  itemBody?: string;
  itemTitle?: string;
  itemDescription?: string;
  itemTimestamp?: string;
  unreadDot?: string;
  actions?: string;
  markAllRead?: string;
  clearAll?: string;
  empty?: string;
};

type NotificationCenterProps = {
  items?: NotificationCenterItem[];
  open?: ControlOrValue<boolean>;
  maxBadgeCount?: number;
  onMarkAllRead?: () => void;
  onClearAll?: () => void;
  classNames?: NotificationCenterClassNames;
  className?: string;
  ref?: Ref<HTMLSpanElement>;
} & Omit<ComponentPropsWithoutRef<'span'>, 'className' | 'children'>;

const container = css`
  position: relative;
  display: inline-flex;
`;

const triggerBtn = css`
  position: relative;
  padding: var(--haze-space-2);
  border-radius: var(--haze-radius-md);
`;

const badgeWrap = css`
  position: absolute;
  inset-block-start: 0;
  inset-inline-end: 0;
  pointer-events: none;
`;

const panelDeltas = css`
  display: flex;
  flex-direction: column;
  gap: var(--haze-space-1);
  width: 360px;
  max-width: calc(100vw - var(--haze-space-4) * 2);
  padding: var(--haze-space-2);
`;

const panelHeader = css`
  display: flex;
  align-items: center;
  gap: var(--haze-space-2);
  padding: var(--haze-space-1) var(--haze-space-2) var(--haze-space-2);
`;

const panelTitle = css`
  margin: 0;
  font-size: var(--haze-text-sm);
  font-weight: var(--haze-weight-semibold);
  line-height: var(--haze-leading-tight);
  color: var(--haze-color-text);
`;

const notificationList = css`
  display: flex;
  flex-direction: column;
  gap: var(--haze-space-1);
  margin: 0;
  padding: 0;
  list-style: none;
  max-height: 60vh;
  overflow-y: auto;
`;

const notificationItem = css`
  display: flex;
  align-items: flex-start;
  gap: var(--haze-space-2);
  padding: var(--haze-space-2);
  border-radius: var(--haze-radius-md);
  background: transparent;

  &:focus-visible {
    outline: none;
    background: var(--haze-color-bg-muted);
    box-shadow: 0 0 0 2px var(--haze-color-focus-ring);
  }

  @media (forced-colors: active) {
    &:focus-visible {
      outline: 2px solid Highlight;
      box-shadow: none;
    }
  }
`;

const itemUnread = css`
  background: var(--haze-color-primary-subtle);

  &:focus-visible {
    background: var(--haze-color-primary-subtle);
  }
`;

const unreadDot = css`
  flex-shrink: 0;
  width: var(--haze-space-2);
  height: var(--haze-space-2);
  margin-block-start: var(--haze-space-1);
  border-radius: var(--haze-radius-full);
  background: var(--haze-color-primary);
`;

const itemIconWrap = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: var(--haze-space-6);
  height: var(--haze-space-6);
  border-radius: var(--haze-radius-md);
`;

const severityColors = {
  info: statusSubtleColors.info,
  success: statusSubtleColors.success,
  warning: statusSubtleColors.warning,
  danger: statusSubtleColors.danger,
} as const;

const itemBody = css`
  display: flex;
  flex-direction: column;
  gap: var(--haze-space-1);
  flex: 1;
  min-width: 0;
`;

const itemTitle = css`
  font-weight: var(--haze-weight-medium);
  color: var(--haze-color-text);
  line-height: var(--haze-leading-tight);
`;

const itemDescription = css`
  color: var(--haze-color-text-secondary);
  line-height: var(--haze-leading-normal);
`;

const itemTimestamp = css`
  flex-shrink: 0;
  margin-block-start: var(--haze-space-1);
  color: var(--haze-color-text-muted);
  font-size: var(--haze-text-xs);
`;

const panelActions = css`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--haze-space-2);
  padding: var(--haze-space-2) var(--haze-space-1) var(--haze-space-1);
  border-top: 1px solid var(--haze-color-border);
`;

const actionBtn = css`
  appearance: none;
  padding: var(--haze-space-1) var(--haze-space-2);
  border-radius: var(--haze-radius-sm);
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-xs);

  &:disabled {
    cursor: not-allowed;
  }
`;

const emptyState = css`
  padding: var(--haze-space-8) var(--haze-space-4);
  text-align: center;
  color: var(--haze-color-text-muted);
`;

function TaskGlyph() {
  return (
    <svg
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth={2}
      strokeLinecap='round'
      strokeLinejoin='round'
      aria-hidden='true'
    >
      <rect x='3' y='4' width='7' height='7' rx='1' />
      <path d='m5 7.5 1.5 1.5L9.5 5.5' />
      <path d='M13 6h8' />
      <path d='M13 12h8' />
      <path d='M13 18h8' />
      <path d='M3.5 13.5 5 15' />
      <path d='M7.5 12.5 5 15l-1.5 4' />
    </svg>
  );
}

function AgentGlyph() {
  return (
    <svg
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth={2}
      strokeLinecap='round'
      strokeLinejoin='round'
      aria-hidden='true'
    >
      <rect x='5' y='9' width='14' height='11' rx='2' />
      <path d='M12 9V5' />
      <circle cx='12' cy='3.5' r='1.5' />
      <path d='M9 14v1.5' />
      <path d='M15 14v1.5' />
    </svg>
  );
}

function SystemGlyph() {
  return (
    <svg
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth={2}
      strokeLinecap='round'
      strokeLinejoin='round'
      aria-hidden='true'
    >
      <rect x='6' y='6' width='12' height='12' rx='2' />
      <rect x='10' y='10' width='4' height='4' rx='1' />
      <path d='M12 2v4' />
      <path d='M12 18v4' />
      <path d='M2 12h4' />
      <path d='M18 12h4' />
    </svg>
  );
}

const kindGlyphs = {
  task: <TaskGlyph />,
  agent: <AgentGlyph />,
  system: <SystemGlyph />,
} as const;

const PANEL_ITEM_SELECTOR =
  ":where([data-slot='notification-item'], [data-slot='mark-all-read'], [data-slot='clear-all']):not([disabled])";

export default function NotificationCenter({
  items = [],
  open: openControl,
  maxBadgeCount = 99,
  onMarkAllRead,
  onClearAll,
  classNames,
  className,
  ref,
  ...rest
}: NotificationCenterProps) {
  const [open, setOpen] = useControl(openControl, false);
  const strings = useStrings('notificationCenter');
  const config = useConfigDefaults('NotificationCenter');
  const resolvedClassNames = mergeClassNames(config, classNames);

  const id = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);

  const { floating, handleKeyDown: handlePanelKeyDown, setPanelRef } = useMenuPanel({
    open,
    setOpen,
    triggerRef,
    selector: PANEL_ITEM_SELECTOR,
  });

  const unreadCount = items.reduce(
    (count, item) => (item.read ? count : count + 1),
    0
  );
  const triggerLabel =
    unreadCount > 0
      ? formatString(strings.triggerLabelUnread, { count: unreadCount })
      : strings.triggerLabel;
  const badgeLabel =
    unreadCount > maxBadgeCount ? `${maxBadgeCount}+` : String(unreadCount);

  return (
    <span
      ref={ref}
      data-slot='notification-center'
      x-class={[container, resolvedClassNames?.root]}
      {...rest}
    >
      <button
        ref={triggerRef}
        type='button'
        data-slot='trigger'
        x-class={[quietIconButton, triggerBtn, resolvedClassNames?.trigger]}
        style={floating.triggerStyle}
        aria-haspopup='dialog'
        aria-expanded={open}
        aria-controls={id}
        aria-label={triggerLabel}
        onPointerDown={floating.onTriggerPointerDown}
        onClick={floating.onTriggerClick}
      >
        <Icon icon={Bell} size='md' />
        {unreadCount > 0 && (
          <span data-slot='badge' x-class={[badgeWrap, resolvedClassNames?.badge]}>
            <Badge color='danger' size='sm'>
              {badgeLabel}
            </Badge>
          </span>
        )}
      </button>
      <FloatingPanel
        ref={setPanelRef}
        behavior={floating}
        placement='bottom-end'
        id={id}
        role='dialog'
        aria-label={strings.panelTitle}
        visualClass={`${panelSurface} ${popoverPanelHidden}`}
        className={classnames(panelDeltas, resolvedClassNames?.panel, className)}
        onKeyDown={handlePanelKeyDown}
      >
        <div data-slot='header' x-class={[panelHeader, resolvedClassNames?.header]}>
          <h2 data-slot='title' x-class={[panelTitle, resolvedClassNames?.title]}>
            {strings.panelTitle}
          </h2>
        </div>
        {items.length > 0 ? (
          <ul
            data-slot='list'
            x-class={[notificationList, resolvedClassNames?.list]}
          >
            {items.map((item) => {
              const severity = item.severity ?? 'info';
              const kind = item.kind ?? 'system';
              const unread = item.read !== true;
              return (
                <li
                  key={item.key}
                  data-slot='notification-item'
                  data-severity={severity}
                  data-kind={kind}
                  x-class={[
                    notificationItem,
                    unread && itemUnread,
                    resolvedClassNames?.item,
                  ]}
                >
                  {unread && (
                    <span
                      data-slot='unread-dot'
                      role='img'
                      aria-label={strings.unreadLabel}
                      x-class={[unreadDot, resolvedClassNames?.unreadDot]}
                    />
                  )}
                  <span
                    data-slot='item-icon'
                    x-class={[
                      itemIconWrap,
                      severityColors[severity],
                      resolvedClassNames?.itemIcon,
                    ]}
                  >
                    <Icon size='sm'>{kindGlyphs[kind]}</Icon>
                  </span>
                  <span data-slot='item-body' x-class={[itemBody, resolvedClassNames?.itemBody]}>
                    <span
                      data-slot='item-title'
                      x-class={[itemTitle, resolvedClassNames?.itemTitle]}
                    >
                      {item.title}
                    </span>
                    {item.description !== undefined && (
                      <span
                        data-slot='item-description'
                        x-class={[
                          itemDescription,
                          resolvedClassNames?.itemDescription,
                        ]}
                      >
                        {item.description}
                      </span>
                    )}
                    {item.timestamp !== undefined && (
                      <span
                        data-slot='item-timestamp'
                        x-class={[
                          itemTimestamp,
                          resolvedClassNames?.itemTimestamp,
                        ]}
                      >
                        {item.timestamp}
                      </span>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        ) : (
          <div data-slot='empty' x-class={[emptyState, resolvedClassNames?.empty]}>
            {strings.empty}
          </div>
        )}
        <div
          data-slot='actions'
          x-class={[panelActions, resolvedClassNames?.actions]}
        >
          <button
            type='button'
            data-slot='mark-all-read'
            tabIndex={-1}
            x-class={[quietIconButton, actionBtn, resolvedClassNames?.markAllRead]}
            disabled={unreadCount === 0}
            onClick={onMarkAllRead}
          >
            {strings.markAllRead}
          </button>
          <button
            type='button'
            data-slot='clear-all'
            tabIndex={-1}
            x-class={[quietIconButton, actionBtn, resolvedClassNames?.clearAll]}
            disabled={items.length === 0}
            onClick={onClearAll}
          >
            {strings.clearAll}
          </button>
        </div>
      </FloatingPanel>
    </span>
  );
}

export type {
  NotificationCenterClassNames,
  NotificationCenterItem,
  NotificationCenterKind,
  NotificationCenterProps,
  NotificationCenterSeverity,
};
