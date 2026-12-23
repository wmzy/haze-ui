import type { Dispatch, SetStateAction } from 'react';

import { useCallback } from 'react';
import { flushSync } from 'react-dom';

import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

/**
 * Run an arbitrary synchronous state update inside a View Transition when the
 * engine supports it and reduced motion is not requested. Always uses
 * `flushSync` so the DOM snapshot sees the committed next state.
 */
export function useViewTransitionUpdate(
  enabled: boolean
): (update: () => void) => void {
  const reducedMotion = usePrefersReducedMotion();
  return useCallback(
    (update) => {
      if (
        !enabled ||
        reducedMotion ||
        typeof document.startViewTransition !== 'function'
      ) {
        update();
        return;
      }
      const transition = document.startViewTransition(() => {
        flushSync(update);
      });
      transition.ready.catch(() => undefined);
      transition.finished.catch(() => undefined);
    },
    [enabled, reducedMotion]
  );
}

export function useViewTransitionFlip(
  enabled: boolean,
  setOpen: Dispatch<SetStateAction<boolean>>
): Dispatch<SetStateAction<boolean>> {
  const run = useViewTransitionUpdate(enabled);
  return useCallback(
    (next) => {
      run(() => setOpen(next));
    },
    [run, setOpen]
  );
}
