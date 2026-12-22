import type { Dispatch, SetStateAction } from 'react';

import { useCallback } from 'react';
import { flushSync } from 'react-dom';

import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

export function useViewTransitionFlip(
  enabled: boolean,
  setOpen: Dispatch<SetStateAction<boolean>>
): Dispatch<SetStateAction<boolean>> {
  const reducedMotion = usePrefersReducedMotion();
  return useCallback(
    (next) => {
      if (
        !enabled ||
        reducedMotion ||
        typeof document.startViewTransition !== 'function'
      ) {
        setOpen(next);
        return;
      }
      const transition = document.startViewTransition(() => {
        flushSync(() => {
          setOpen(next);
        });
      });
      transition.ready.catch(() => undefined);
      transition.finished.catch(() => undefined);
    },
    [enabled, reducedMotion, setOpen]
  );
}
