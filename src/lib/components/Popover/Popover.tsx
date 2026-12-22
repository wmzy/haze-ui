import type { ReactNode, Ref } from 'react';
import type { ControlOrValue } from 'react-use-control';
import type { CollisionPadding } from '../../utils/collision';

import { css } from '@linaria/core';
import { useId, useRef } from 'react';
import { useControl } from 'react-use-control';

import { classnames } from '../../utils/classnames';
import {
  FloatingPanel,
  FloatingTriggerSpan,
  useFloating,
  useFloatingHandle,
} from '../../utils/floating';
import { floatingPairHost, panelSurface } from '../../utils/panel-skin';
import { useCollisionStrategy } from '../../utils/use-collision-strategy';

type PopoverHandle = {
  open: () => void;
  close: () => void;
  focusTrigger: () => void;
};

type PopoverClassNames = {
  trigger?: string;
  content?: string;
};

type PopoverProps = {
  content: ReactNode;
  open?: ControlOrValue<boolean>;
  collisionPadding?: CollisionPadding;
  classNames?: PopoverClassNames;
  className?: string;
  children: ReactNode;
  ref?: Ref<PopoverHandle>;
};

const panelDeltas = css`
  padding: var(--haze-space-3);
  min-width: var(--haze-popover-min-width, 200px);
`;

export default function Popover({
  content,
  open: openControl,
  collisionPadding,
  classNames,
  className,
  children,
  ref,
}: PopoverProps) {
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

  useFloatingHandle({ ref, setOpen, triggerRef });

  return (
    <span data-slot='popover' x-class={[floatingPairHost]}>
      <FloatingTriggerSpan
        ref={triggerRef}
        behavior={floating}
        open={open}
        controlsId={id}
        className={classNames?.trigger}
      >
        {children}
      </FloatingTriggerSpan>
      <FloatingPanel
        ref={panelRef}
        behavior={floating}
        placement="bottom-span"
        id={id}
        visualClass={panelSurface}
        className={classnames(panelDeltas, className, classNames?.content)}
      >
        {content}
      </FloatingPanel>
    </span>
  );
}

export type { PopoverProps, PopoverHandle, PopoverClassNames };
