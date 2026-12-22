import type {
  ComponentPropsWithoutRef,
  FocusEvent as ReactFocusEvent,
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  ReactNode,
} from 'react';

import {css} from '@linaria/core';

import { focusRingVisible } from '../../utils/focus-ring';

import {
  isFocusInsidePanel,
  useNavigationMenuContext,
  useNavigationMenuItemContext,
} from './NavigationMenuContext';

type NavigationMenuTriggerProps = {
  className?: string;
  children?: ReactNode;
} & Omit<ComponentPropsWithoutRef<'button'>, 'className' | 'children'>;

const base = css`
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  gap: var(--haze-space-2);
  padding: var(--haze-space-2) var(--haze-space-4);
  border: none;
  border-bottom: 2px solid transparent;
  margin-bottom: -1px;
  background: transparent;
  color: var(--haze-color-text-muted);
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
  font-weight: var(--haze-weight-medium);
  cursor: pointer;
  white-space: nowrap;
  transition:
    color var(--haze-duration-fast),
    border-color var(--haze-duration-fast),
    box-shadow var(--haze-duration-fast);

  &:hover {
    color: var(--haze-color-text);
  }


  @media (forced-colors: active) {
    &:focus-visible {
      outline-offset: -2px;
    }
  }
`;

const active = css`
  color: var(--haze-color-primary);
  border-bottom-color: var(--haze-color-primary);

  @media (forced-colors: active) {
    background: Highlight;
    color: HighlightText;
    border-bottom-color: Highlight;
  }
`;

export default function NavigationMenuTrigger({
  className,
  onClick,
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  onKeyDown,
  children,
  ...rest
}: NavigationMenuTriggerProps) {
  const {
    hoverTrigger,
    scheduleClose,
    cancelHoverTimers,
    setActiveValue,
    contentId,
    triggerId,
    classNames,
  } = useNavigationMenuContext();
  const {value, open, floating, triggerRef, hasContent} =
    useNavigationMenuItemContext();

  const handleClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (!hasContent || event.defaultPrevented) return;
    cancelHoverTimers();
    floating.onTriggerClick();
  };

  const handleBlur = (event: ReactFocusEvent<HTMLButtonElement>) => {
    onBlur?.(event);
    const next = event.relatedTarget;
    const panel = floating.panelRef.current;
    if (next instanceof Node && panel?.contains(next)) {
      cancelHoverTimers();
      return;
    }
    scheduleClose();
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(event);
    if (event.key === 'Escape' && open) {
      cancelHoverTimers();
      setActiveValue(null);
    }
  };

  return (
    <button
      type='button'
      ref={triggerRef}
      data-haze-navigation-menu-trigger=''
      data-slot='trigger'
      id={hasContent ? triggerId(value) : undefined}
      style={floating.triggerStyle}
      aria-expanded={hasContent ? open : undefined}
      aria-controls={hasContent ? contentId(value) : undefined}
      onPointerDown={floating.onTriggerPointerDown}
      onClick={handleClick}
      onMouseEnter={(event) => {
        onMouseEnter?.(event);
        if (hasContent) hoverTrigger(value);
      }}
      onMouseLeave={(event) => {
        onMouseLeave?.(event);
        if (isFocusInsidePanel(floating.panelRef.current)) return;
        scheduleClose();
      }}
      onFocus={(event) => {
        onFocus?.(event);
        if (hasContent) hoverTrigger(value);
      }}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      x-class={[base, focusRingVisible, open && active, classNames?.trigger, className]}
      {...rest}
    >
      {children}
    </button>
  );
}

export type {NavigationMenuTriggerProps};
