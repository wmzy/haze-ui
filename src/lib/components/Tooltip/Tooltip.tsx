import type { ReactNode, Ref } from 'react';
import type { ControlOrValue } from 'react-use-control';
import type { CollisionPadding } from '../../utils/collision';

import { css } from '@linaria/core';
import { useId, useRef } from 'react';
import { useControl } from 'react-use-control';

import { useConfigDefaults } from '../ConfigProvider/useConfigDefaults';

import {
  floatingPlacementClasses,
  useFloating,
  useFloatingPosition,
  type FloatingPlacement,
} from '../../utils/floating';
import { floatingPairHost } from '../../utils/panel-skin';
import {
  tooltipBubbleDeclarations,
  tooltipBubbleForcedColors,
} from '../../utils/tooltip-bubble-skin';
import { useCollisionStrategy } from '../../utils/use-collision-strategy';
import { useHoverIntent } from '../../utils/use-hover-intent';

type TooltipClassNames = {
  root?: string;
  trigger?: string;
  content?: string;
};

type TooltipProps = {
  content: ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  delay?: number;
  open?: ControlOrValue<boolean>;
  collisionPadding?: CollisionPadding;
  classNames?: TooltipClassNames;
  className?: string;
  ref?: Ref<HTMLSpanElement>;
  children: ReactNode;
};

const bubble = css`
${tooltipBubbleDeclarations}

${tooltipBubbleForcedColors}
`;

const placements = {
  top: 'top',
  bottom: 'bottom-center',
  left: 'left',
  right: 'right',
} as const satisfies Record<string, FloatingPlacement>;

export default function Tooltip({
  content,
  position = 'top',
  delay: delayProp,
  open: openControl,
  collisionPadding,
  classNames,
  className,
  ref,
  children,
}: TooltipProps) {
  const config = useConfigDefaults('Tooltip');
  const delay = delayProp ?? config.delay ?? 150;
  const [open, setOpen] = useControl(openControl, false);
  const id = useId();
  const triggerRef = useRef<HTMLSpanElement>(null);
  const panelRef = useRef<HTMLSpanElement>(null);
  const placement = placements[position];

  const collision = useCollisionStrategy(collisionPadding);
  const floating = useFloating({
    open,
    setOpen,
    triggerRef,
    panelRef,
    animated: true,
  });
  useFloatingPosition({ behavior: floating, placement, collision });

  const intent = useHoverIntent({
    openDelay: delay,
    closeDelay: 0,
    onOpen: () => setOpen(true),
    onClose: () => setOpen(false),
  });

  return (
    <span ref={ref} data-slot='tooltip' x-class={[floatingPairHost, className, classNames?.root]}>
      <span
        ref={triggerRef}
        data-slot='trigger'
        x-class={[classNames?.trigger]}
        style={floating.triggerStyle}
        aria-describedby={id}
        onMouseEnter={() => intent.scheduleOpen()}
        onMouseLeave={() => intent.scheduleClose()}
        onFocus={() => intent.scheduleOpen()}
        onBlur={() => intent.scheduleClose()}
      >
        {children}
      </span>
      <span
        id={id}
        ref={panelRef}
        data-slot='content'
        role="tooltip"
        data-state={floating.dataState}
        {...floating.panelAttrs}
        x-class={[
          bubble,
          ...floating.panelClasses,
          ...floatingPlacementClasses(floating, placement, floating.direction),
          classNames?.content,
        ]}
      >
        {content}
      </span>
    </span>
  );
}

export type { TooltipProps, TooltipClassNames };
