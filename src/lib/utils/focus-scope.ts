import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';

import { focusFirst, getTabbables } from './focus';

export type FocusScopeOptions = {
  enabled: boolean;
  trapped?: boolean;
  autoFocus?: boolean;
  returnFocus?: boolean;
  onMountAutoFocus?: (event: Event) => void;
  onUnmountAutoFocus?: (event: Event) => void;
};

const MOUNT_EVENT = 'hazefocusmount';
const UNMOUNT_EVENT = 'hazefocusunmount';

function focusBody(): void {
  document.body.focus();
  if (
    document.activeElement !== document.body &&
    document.activeElement instanceof HTMLElement
  ) {
    document.activeElement.blur();
  }
}

export function useFocusScope(
  options: FocusScopeOptions
): (node: HTMLElement | null) => void {
  const optionsRef = useRef(options);
  useLayoutEffect(() => {
    optionsRef.current = options;
  });

  const nodeRef = useRef<HTMLElement | null>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const setScope = useCallback((node: HTMLElement | null) => {
    nodeRef.current = node;
  }, []);

  useEffect(() => {
    if (!options.enabled) return;
    const armed = optionsRef.current;
    let disposed = false;

    const activeElement = document.activeElement;
    returnFocusRef.current =
      activeElement instanceof HTMLElement ? activeElement : null;

    const mountEvent = new Event(MOUNT_EVENT, { bubbles: false, cancelable: true });
    nodeRef.current?.dispatchEvent(mountEvent);
    armed.onMountAutoFocus?.(mountEvent);
    if (
      !mountEvent.defaultPrevented &&
      armed.autoFocus !== false &&
      nodeRef.current
    ) {
      focusFirst(nodeRef.current);
    }

    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== 'Tab') return;
      const scope = nodeRef.current;
      if (!scope) return;
      const tabbables = getTabbables(scope);
      const first = tabbables[0];
      const last = tabbables[tabbables.length - 1];
      if (!first || !last) {
        event.preventDefault();
        return;
      }
      const active = document.activeElement;
      const inScope = active !== null && scope.contains(active);
      if (event.shiftKey) {
        if (active === first || !inScope) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !inScope) {
        event.preventDefault();
        first.focus();
      }
    };

    const onFocusOut = (event: FocusEvent): void => {
      const scope = nodeRef.current;
      if (
        !scope ||
        !(event.target instanceof Node) ||
        !scope.contains(event.target)
      ) {
        return;
      }
      const related = event.relatedTarget;
      const leaked =
        related instanceof Node
          ? !scope.contains(related)
          :
            document.activeElement === document.body;
      if (!leaked) return;
      queueMicrotask(() => {
        if (disposed) return;
        const currentScope = nodeRef.current;
        if (!currentScope) return;
        const active = document.activeElement;
        if (active !== null && currentScope.contains(active)) return;
        focusFirst(currentScope);
      });
    };

    if (armed.trapped) {
      document.addEventListener('keydown', onKeyDown);
      document.addEventListener('focusout', onFocusOut);
    }

    return () => {
      disposed = true;
      if (armed.trapped) {
        document.removeEventListener('keydown', onKeyDown);
        document.removeEventListener('focusout', onFocusOut);
      }

      const latest = optionsRef.current;
      const unmountEvent = new Event(UNMOUNT_EVENT, {
        bubbles: false,
        cancelable: true,
      });
      nodeRef.current?.dispatchEvent(unmountEvent);
      latest.onUnmountAutoFocus?.(unmountEvent);
      if (unmountEvent.defaultPrevented || latest.returnFocus === false) return;

      const scope = nodeRef.current;
      const active = document.activeElement;
      const inside = scope !== null && active !== null && scope.contains(active);
      if (active !== document.body && active !== null && !inside) return;

      const target = returnFocusRef.current;
      if (target?.isConnected) {
        target.focus();
      }
      if (document.activeElement !== target) {
        focusBody();
      }
    };
  }, [options.enabled]);

  return setScope;
}
