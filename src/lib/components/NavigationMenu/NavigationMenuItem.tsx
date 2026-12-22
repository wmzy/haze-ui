import type {ComponentPropsWithoutRef, ReactNode, SetStateAction} from 'react';

import {css} from '@linaria/core';
import {Children, useCallback, useEffect, isValidElement, useMemo, useRef} from 'react';

import {useFloating} from '../../utils/floating';

import NavigationMenuContent from './NavigationMenuContent';
import {
  isFocusInsidePanel,
  NavigationMenuItemProvider,
  useNavigationMenuContext,
} from './NavigationMenuContext';

type NavigationMenuItemProps = {
  value: string;
  className?: string;
  children?: ReactNode;
} & Omit<ComponentPropsWithoutRef<'li'>, 'className' | 'children'>;

const item = css`
  display: flex;
  position: relative;
`;

export default function NavigationMenuItem({
  value,
  className,
  children,
  ...rest
}: NavigationMenuItemProps) {
  const {activeValue, setActiveValue, classNames} = useNavigationMenuContext();
  const open = activeValue === value;

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  const setOpenForEngine = useCallback(
    (update: SetStateAction<boolean>) => {
      setActiveValue((prev) => {
        const isOpen = prev === value;
        const next = typeof update === 'function' ? update(isOpen) : update;
        if (next === isOpen) return prev;
        return next ? value : null;
      });
    },
    [setActiveValue, value]
  );

  const floating = useFloating({
    open,
    setOpen: setOpenForEngine,
    triggerRef,
    panelRef,
    animated: true,
  });

  const hasContent = useMemo(
    () =>
      Children.toArray(children).some(
        (child) => isValidElement(child) && child.type === NavigationMenuContent
      ),
    [children]
  );

  const wasOpenRef = useRef(false);
  useEffect(() => {
    const wasOpen = wasOpenRef.current;
    wasOpenRef.current = open;
    if (!wasOpen || open) return;
    if (!isFocusInsidePanel(panelRef.current)) return;
    triggerRef.current?.focus();
  }, [open]);

  const itemValue = useMemo(
    () => ({value, open, floating, triggerRef, panelRef, hasContent}),
    [value, open, floating, triggerRef, panelRef, hasContent]
  );

  return (
    <li data-slot='item' x-class={[item, classNames?.item, className]} {...rest}>
      <NavigationMenuItemProvider value={itemValue}>
        {children}
      </NavigationMenuItemProvider>
    </li>
  );
}

export type {NavigationMenuItemProps};
