import type {ComponentPropsWithoutRef, ReactNode} from 'react';

import {css} from '@linaria/core';
import {useEffect} from 'react';

import {classnames} from '../../utils/classnames';
import {FloatingPanel} from '../../utils/floating';
import {panelSurface} from '../../utils/panel-skin';

import {
  isFocusInsidePanel,
  useNavigationMenuContext,
  useNavigationMenuItemContext,
} from './NavigationMenuContext';

type NavigationMenuContentProps = {
  className?: string;
  children?: ReactNode;
} & Omit<ComponentPropsWithoutRef<'div'>, 'className' | 'children'>;

const panelDeltas = css`
  min-width: 240px;
  max-width: 480px;
  padding: var(--haze-space-4);
`;

export default function NavigationMenuContent({
  className,
  children,
  ...rest
}: NavigationMenuContentProps) {
  const {
    scheduleClose,
    cancelHoverTimers,
    contentId,
    triggerId,
    classNames,
    stretchToTrigger,
  } = useNavigationMenuContext();
  const {value, floating, panelRef} = useNavigationMenuItemContext();

  const {shown, triggerRef} = floating;
  useEffect(() => {
    if (!stretchToTrigger || !shown) return;
    const panel = panelRef.current;
    const trigger = triggerRef.current;
    if (!panel || !trigger) return;
    panel.style.minWidth = `${trigger.getBoundingClientRect().width}px`;
  }, [stretchToTrigger, shown, triggerRef, panelRef]);

  return (
    <FloatingPanel
      ref={panelRef}
      behavior={floating}
      placement='bottom'
      id={contentId(value)}
      aria-labelledby={triggerId(value)}
      visualClass={panelSurface}
      className={classnames(panelDeltas, className, classNames?.content)}
      onMouseEnter={cancelHoverTimers}
      onMouseLeave={() => {
        if (isFocusInsidePanel(panelRef.current)) return;
        scheduleClose();
      }}
      {...rest}
    >
      {children}
    </FloatingPanel>
  );
}

export type {NavigationMenuContentProps};
