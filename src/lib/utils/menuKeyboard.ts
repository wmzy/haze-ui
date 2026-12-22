import type { KeyboardEvent as ReactKeyboardEvent, RefObject } from 'react';
import type { AxisMove, AxisOrientation } from './axis-traversal';
import type { Direction } from './direction';

import { useCallback, useEffect, useRef } from 'react';

import { axisMove, axisMoveTarget, findWrapIndex } from './axis-traversal';
import { getDirection, inlineAxisKeys } from './direction';

export const TYPEAHEAD_WINDOW_MS = 500;

const MENU_ITEM_SELECTOR = '[role^="menuitem"]:not([disabled])';

const CHECKABLE_MENU_ROLES = new Set(['menuitemcheckbox', 'menuitemradio']);

export function getEnabledMenuItems(
  container: HTMLElement | null,
  selector: string = MENU_ITEM_SELECTOR
): HTMLElement[] {
  if (!container) return [];
  const items = Array.from(container.querySelectorAll<HTMLElement>(selector));
  if (container.getAttribute('role') === 'menu') {
    return items.filter((el) => el.closest('[role="menu"]') === container);
  }
  return items;
}

export function focusListEdge(
  container: HTMLElement | null,
  edge: 'first' | 'last',
  selector?: string
): HTMLElement | null {
  const items = getEnabledMenuItems(container, selector);
  const target = edge === 'first' ? items[0] : items[items.length - 1];
  target?.focus();
  return target ?? null;
}

type MoveFocusInAxisOptions = {
  container: HTMLElement | null;
  selector?: string;
  orientation: AxisOrientation;
};

export function moveFocusInAxis(
  event: ReactKeyboardEvent,
  { container, selector, orientation }: MoveFocusInAxisOptions
): boolean {
  const move = axisMove(event.key, orientation, getDirection(container));
  if (!move) return false;
  const items = getEnabledMenuItems(container, selector);
  if (items.length === 0) return false;

  event.preventDefault();
  const target = axisMoveTarget(move, {
    current: items.indexOf(document.activeElement as HTMLElement),
    length: items.length,
  });
  items[target]?.focus();
  return true;
}

type UseMenuKeyboardOptions = {
  menuRef: RefObject<HTMLElement | null>;
  onClose: () => void;
  selector?: string;
  onCloseToStart?: () => void;
  orientation?: AxisOrientation;
};

type MenuKeyEvent = Pick<
  KeyboardEvent,
  'key' | 'ctrlKey' | 'metaKey' | 'altKey' | 'target'
>;

export type MenuKeyAction =
  | { kind: 'move'; move: AxisMove }
  | { kind: 'close' }
  | { kind: 'close-to-start' }
  | { kind: 'activate' }
  | { kind: 'typeahead'; char: string };

type ResolveMenuKeyContext = {
  orientation: AxisOrientation;
  dir: Direction | 'auto';
  closeToStart?: boolean;
};

export function resolveMenuKey(
  event: MenuKeyEvent,
  { orientation, dir, closeToStart = false }: ResolveMenuKeyContext
): MenuKeyAction | null {
  const { key } = event;
  if (closeToStart && key === inlineAxisKeys('horizontal', dir).prev) {
    return { kind: 'close-to-start' };
  }
  const move = axisMove(key, orientation, dir);
  if (move) return { kind: 'move', move };
  if (key === 'Escape' || key === 'Tab') return { kind: 'close' };
  if (key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) {
    return null;
  }
  if (
    key === ' ' &&
    event.target instanceof Element &&
    CHECKABLE_MENU_ROLES.has(event.target.getAttribute('role') ?? '')
  ) {
    return { kind: 'activate' };
  }
  return { kind: 'typeahead', char: key };
}

export function typeaheadTarget(
  length: number,
  current: number,
  typed: string,
  textAt: (index: number) => string | undefined
): number {
  return findWrapIndex(
    length,
    current + 1,
    (index) => textAt(index)?.toLowerCase().startsWith(typed) ?? false
  );
}

export function useTypeahead(): (char: string) => string {
  const typedRef = useRef('');
  const resetTimerRef = useRef(0);

  useEffect(
    () => () => window.clearTimeout(resetTimerRef.current),
    []
  );

  return useCallback((char: string) => {
    const typed = (typedRef.current + char).toLowerCase();
    typedRef.current = typed;
    window.clearTimeout(resetTimerRef.current);
    resetTimerRef.current = window.setTimeout(() => {
      typedRef.current = '';
    }, TYPEAHEAD_WINDOW_MS);
    return typed;
  }, []);
}

export function useMenuKeyboard({
  menuRef,
  onClose,
  selector,
  onCloseToStart,
  orientation = 'vertical',
}: UseMenuKeyboardOptions) {
  const pushTyped = useTypeahead();

  return useCallback(
    (event: ReactKeyboardEvent) => {
      const items = getEnabledMenuItems(menuRef.current, selector);
      if (items.length === 0) return;
      const current = items.indexOf(document.activeElement as HTMLElement);

      const action = resolveMenuKey(event, {
        orientation,
        dir: getDirection(menuRef.current),
        closeToStart: onCloseToStart !== undefined,
      });
      if (!action || action.kind === 'activate') return;

      event.preventDefault();
      switch (action.kind) {
        case 'move': {
          const target = axisMoveTarget(action.move, {
            current,
            length: items.length,
          });
          items[target]?.focus();
          return;
        }
        case 'close':
          onClose();
          return;
        case 'close-to-start':
          onCloseToStart?.();
          return;
        case 'typeahead': {
          const match = typeaheadTarget(
            items.length,
            current,
            pushTyped(action.char),
            (index) => items[index]?.textContent
          );
          if (match >= 0) items[match]?.focus();
        }
      }
    },
    [menuRef, onClose, selector, onCloseToStart, orientation, pushTyped]
  );
}

type UseRovingTabindexOptions = {
  menuRef: RefObject<HTMLElement | null>;
  active: boolean;
  selector?: string;
};

export function useRovingTabindex({
  menuRef,
  active,
  selector = MENU_ITEM_SELECTOR,
}: UseRovingTabindexOptions) {
  useEffect(() => {
    const menu = menuRef.current;
    if (!active || !menu) return;

    const sync = () => {
      const items = getEnabledMenuItems(menu, selector);
      if (items.length === 0) return;
      const stop = items.findIndex((el) => el.tabIndex === 0);
      const next = stop >= 0 ? stop : 0;
      items.forEach((el, index) => {
        el.tabIndex = index === next ? 0 : -1;
      });
    };
    sync();

    const observer = new MutationObserver(sync);
    observer.observe(menu, { childList: true, subtree: true });

    const handleFocusIn = (event: FocusEvent) => {
      const items = getEnabledMenuItems(menu, selector);
      if (!items.includes(event.target as HTMLElement)) return;
      items.forEach((el) => {
        el.tabIndex = el === event.target ? 0 : -1;
      });
    };
    menu.addEventListener('focusin', handleFocusIn);
    return () => {
      observer.disconnect();
      menu.removeEventListener('focusin', handleFocusIn);
    };
  }, [menuRef, active, selector]);
}
