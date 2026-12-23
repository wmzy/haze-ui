import type { RefObject } from 'react';

import { useCallback, useMemo, useSyncExternalStore } from 'react';

export type FullscreenTarget = HTMLElement | RefObject<HTMLElement | null>;

export type UseFullscreenHandle = {
  readonly isFullscreen: boolean;
  enter: () => void;
  exit: () => void;
  toggle: () => void;
};

function resolveElement(target?: FullscreenTarget): HTMLElement | null {
  if (!target) return document.documentElement;
  return 'current' in target ? target.current : target;
}

export function useFullscreen(
  target?: FullscreenTarget
): [boolean, () => void, UseFullscreenHandle] {
  const subscribe = useCallback((onChange: () => void) => {
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const getSnapshot = useCallback(
    () => document.fullscreenElement === resolveElement(target),
    [target]
  );
  const isFullscreen = useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => false
  );

  const enter = useCallback(() => {
    const el = resolveElement(target);
    if (!el || typeof el.requestFullscreen !== 'function') return;
    void el.requestFullscreen().catch(() => undefined);
  }, [target]);

  const exit = useCallback(() => {
    if (
      typeof document.exitFullscreen === 'function' &&
      document.fullscreenElement === resolveElement(target)
    ) {
      void document.exitFullscreen().catch(() => undefined);
    }
  }, [target]);

  const toggle = useCallback(() => {
    if (document.fullscreenElement === resolveElement(target)) exit();
    else enter();
  }, [target, enter, exit]);

  const handle = useMemo<UseFullscreenHandle>(
    () => ({ isFullscreen, enter, exit, toggle }),
    [isFullscreen, enter, exit, toggle]
  );

  return [isFullscreen, toggle, handle];
}
