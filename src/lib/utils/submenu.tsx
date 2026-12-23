/* eslint-disable react-refresh/only-export-components --
   internal primitives module (hooks + shell component), not a
   fast-refresh boundary; consumers re-render through their own files. */
import type { KeyboardEvent as ReactKeyboardEvent, ReactNode, RefObject } from 'react';
import type { ControlOrValue } from 'react-use-control';

import { css } from '@linaria/core';
import { createContext, useCallback, useContext, useId, useLayoutEffect, useRef } from 'react';
import { useControl } from 'react-use-control';

import { getDirection, inlineAxisKeys } from './direction';
import { useFloating, useOpenWithChange, type FloatingBehavior } from './floating';
import { getEnabledMenuItems, useMenuKeyboard, useRovingTabindex } from './menuKeyboard';
import { useFocusWhenShown } from './use-focus-when-shown';
import { useHoverIntent } from './use-hover-intent';

export const SUBMENU_OPEN_DELAY_MS = 120;
export const SUBMENU_CLOSE_GRACE_MS = 160;

type UseSubmenuOptions = {
  open?: ControlOrValue<boolean>;
  onOpenChange?: (open: boolean) => void;
};

export type SubmenuBehavior = {
  open: boolean;
  triggerRef: RefObject<HTMLButtonElement | null>;
  contentRef: RefObject<HTMLDivElement | null>;
  contentId: string;
  floating: FloatingBehavior;
  onTriggerPointerEnter: () => void;
  handleTriggerKeyDown: (event: ReactKeyboardEvent) => void;
  contentKeyDown: (event: ReactKeyboardEvent) => void;
};

export function useSubmenu({
  open: openControl,
  onOpenChange,
}: UseSubmenuOptions): SubmenuBehavior {
  const [open, setOpenState] = useControl(openControl, false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const contentId = useId();
  const focusRequestRef = useRef(false);

  const setOpen = useOpenWithChange(open, setOpenState, onOpenChange);

  const floating = useFloating({
    open,
    setOpen,
    triggerRef,
    panelRef: contentRef,
    animated: true,
  });

  const intent = useHoverIntent({
    openDelay: SUBMENU_OPEN_DELAY_MS,
    closeDelay: SUBMENU_CLOSE_GRACE_MS,
    isOpen: () => open,
    onOpen: () => setOpen(true),
    onClose: () => setOpen(false),
  });

  const onTriggerPointerEnter = useCallback(() => {
    if (triggerRef.current?.disabled) return;
    intent.scheduleOpen();
  }, [intent]);

  // Layout phase so the handler's open closure tracks the committed DOM: the
  // hover-intent options are synced the same way, and both must agree before
  // any pointer event can observe a state change.
  useLayoutEffect(() => {
    const inRegion = (target: EventTarget | null) =>
      target instanceof Node &&
      Boolean(
        triggerRef.current?.contains(target) ||
          contentRef.current?.contains(target)
      );
    const handlePointerOver = (event: PointerEvent) => {
      if (inRegion(event.target)) {
        if (open) intent.cancel();
        return;
      }
      intent.scheduleClose();
    };
    document.addEventListener('pointerover', handlePointerOver);
    return () => {
      document.removeEventListener('pointerover', handlePointerOver);
      if (open) intent.cancel();
    };
  }, [open, intent]);

  const focusFirstItem = useCallback(() => {
    getEnabledMenuItems(contentRef.current)[0]?.focus();
  }, []);

  useFocusWhenShown(open && floating.shown, () => {
    if (!focusRequestRef.current) return null;
    focusRequestRef.current = false;
    return getEnabledMenuItems(contentRef.current)[0];
  });

  const closeAndRestoreFocus = useCallback(() => {
    const restore = contentRef.current?.contains(document.activeElement) ?? false;
    setOpen(false);
    if (restore) triggerRef.current?.focus();
  }, [setOpen]);

  const handleTriggerKeyDown = useCallback(
    (event: ReactKeyboardEvent) => {
      if (triggerRef.current?.disabled) return;
      const { next: openKey, prev: closeKey } = inlineAxisKeys(
        'horizontal',
        getDirection(triggerRef.current)
      );
      if (event.key === openKey) {
        event.preventDefault();
        event.stopPropagation();
        if (open) {
          focusFirstItem();
        } else {
          focusRequestRef.current = true;
          setOpen(true);
        }
      } else if (open && (event.key === closeKey || event.key === 'Escape')) {
        event.preventDefault();
        event.stopPropagation();
        closeAndRestoreFocus();
      }
    },
    [open, setOpen, focusFirstItem, closeAndRestoreFocus]
  );

  const levelKeyDown = useMenuKeyboard({
    menuRef: contentRef,
    onClose: closeAndRestoreFocus,
    onCloseToStart: closeAndRestoreFocus,
  });

  const contentKeyDown = useCallback(
    (event: ReactKeyboardEvent) => {
      levelKeyDown(event);
      if (event.key !== 'Tab') event.stopPropagation();
    },
    [levelKeyDown]
  );

  useRovingTabindex({ menuRef: contentRef, active: open });

  return {
    open,
    triggerRef,
    contentRef,
    contentId,
    floating,
    onTriggerPointerEnter,
    handleTriggerKeyDown,
    contentKeyDown,
  };
}


const SubmenuContext = createContext<SubmenuBehavior | undefined>(undefined);

export const SubmenuProvider = SubmenuContext.Provider;

export function useSubmenuContext(): SubmenuBehavior {
  const ctx = useContext(SubmenuContext);
  if (!ctx) {
    throw new Error(
      'Submenu components must be used within <MenuSub> or <DropdownMenuSub>'
    );
  }
  return ctx;
}


const submenuWrapper = css`
  position: relative;
  display: block;
`;

type SubmenuShellProps = {
  open?: ControlOrValue<boolean>;
  onOpenChange?: (open: boolean) => void;
  familyClass?: string;
  className?: string;
  children: ReactNode;
};

export function SubmenuShell({
  open,
  onOpenChange,
  familyClass,
  className,
  children,
}: SubmenuShellProps) {
  const sub = useSubmenu({ open, onOpenChange });
  return (
    <SubmenuProvider value={sub}>
      <div data-slot='menu-sub' x-class={[submenuWrapper, familyClass, className]}>
        {children}
      </div>
    </SubmenuProvider>
  );
}
