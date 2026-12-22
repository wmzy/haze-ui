import type { FocusEvent as ReactFocusEvent, ReactNode } from 'react';
import type { ControlOrValue } from 'react-use-control';
import type { CollisionPadding } from '../../utils/collision';
import type { FloatingPlacement } from '../../utils/floating';

import { css } from '@linaria/core';
import { useEffect, useId, useRef } from 'react';
import { useControl } from 'react-use-control';

import { useConfigDefaults } from '../ConfigProvider/useConfigDefaults';

import { classnames } from '../../utils/classnames';
import { FloatingPanel, useFloating } from '../../utils/floating';
import { getTabbables } from '../../utils/focus';
import { floatingPairHost, panelSurface } from '../../utils/panel-skin';
import { useCollisionStrategy } from '../../utils/use-collision-strategy';
import { useHoverIntent } from '../../utils/use-hover-intent';

type HoverCardProps = {
  content: ReactNode;
  openDelay?: number;
  closeDelay?: number;
  interactive?: boolean;
  placement?: FloatingPlacement;
  open?: ControlOrValue<boolean>;
  collisionPadding?: CollisionPadding;
  className?: string;
  children: ReactNode;
};

const panelDeltas = css`
  min-width: var(--haze-hovercard-min-width, 240px);
  max-width: var(--haze-hovercard-max-width, 320px);
  padding: var(--haze-space-4);
`;

const DEFAULT_OPEN_DELAY = 200;
const DEFAULT_CLOSE_DELAY = 120;
const INTERACTIVE_CLOSE_DELAY = 300;

export default function HoverCard({
  content,
  openDelay: openDelayProp,
  closeDelay: closeDelayProp,
  interactive = false,
  placement = 'bottom-span',
  open: openControl,
  collisionPadding,
  className,
  children,
}: HoverCardProps) {
  const config = useConfigDefaults('HoverCard');
  const openDelay = openDelayProp ?? config.openDelay ?? DEFAULT_OPEN_DELAY;
  const closeDelay =
    closeDelayProp ??
    config.closeDelay ??
    (interactive ? INTERACTIVE_CLOSE_DELAY : DEFAULT_CLOSE_DELAY);
  const [open, setOpen] = useControl(openControl, false);
  const id = useId();

  const triggerRef = useRef<HTMLSpanElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const collision = useCollisionStrategy(collisionPadding);
  const floating = useFloating({
    open,
    setOpen,
    triggerRef,
    panelRef,
    animated: true,
    collision,
  });

  const intent = useHoverIntent({
    openDelay,
    closeDelay,
    isOpen: () => open,
    onOpen: () => setOpen(true),
    onClose: () => setOpen(false),
  });
  const schedulePointerClose = () => {
    if (
      interactive &&
      panelRef.current !== null &&
      document.activeElement instanceof Node &&
      panelRef.current.contains(document.activeElement)
    ) {
      return;
    }
    intent.scheduleClose();
  };

  const handleFocusOut = (event: ReactFocusEvent<HTMLSpanElement>) => {
    const next = event.relatedTarget;
    if (next instanceof Node && event.currentTarget.contains(next)) {
      intent.cancel();
      return;
    }
    intent.scheduleClose();
  };

  const wasOpenRef = useRef(false);
  useEffect(() => {
    const wasOpen = wasOpenRef.current;
    wasOpenRef.current = open;
    if (!interactive || !wasOpen || open) return;
    const panel = panelRef.current;
    const active = document.activeElement;
    if (
      !panel ||
      !(active instanceof Node) ||
      !panel.contains(active)
    ) {
      return;
    }
    const trigger = triggerRef.current;
    if (!trigger) return;
    const target = getTabbables(trigger)[0] ?? trigger;
    if (target === trigger && trigger.getAttribute('tabindex') === null) {
      trigger.tabIndex = -1;
    }
    target.focus();
  }, [open, interactive]);

  return (
    <span
      data-slot='hover-card'
      x-class={[floatingPairHost]}
      onBlur={interactive ? handleFocusOut : undefined}
    >
      <span
        ref={triggerRef}
        data-slot='trigger'
        style={floating.triggerStyle}
        aria-describedby={id}
        onMouseEnter={() => intent.scheduleOpen()}
        onMouseLeave={interactive ? schedulePointerClose : () => intent.scheduleClose()}
        onFocus={() => intent.scheduleOpen()}
        onBlur={interactive ? undefined : () => intent.scheduleClose()}
      >
        {children}
      </span>
      <FloatingPanel
        ref={panelRef}
        behavior={floating}
        placement={placement}
        id={id}
        visualClass={panelSurface}
        className={classnames(panelDeltas, className)}
        onMouseEnter={() => intent.cancel()}
        onMouseLeave={interactive ? schedulePointerClose : () => intent.scheduleClose()}
      >
        {content}
      </FloatingPanel>
    </span>
  );
}

export type { HoverCardProps };
