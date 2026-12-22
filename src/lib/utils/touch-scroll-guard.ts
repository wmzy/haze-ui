import { useCallback, useEffect, useRef } from 'react';


export function useTouchScrollGuard(decide: (event: TouchEvent) => boolean): {
  claim: () => void;
  release: () => void;
} {
  const decideRef = useRef(decide);
  useEffect(() => {
    decideRef.current = decide;
  });

  const listener = useCallback((event: TouchEvent) => {
    if (event.defaultPrevented) return;
    if (decideRef.current(event)) event.preventDefault();
  }, []);

  useEffect(
    () => () => {
      document.removeEventListener('touchmove', listener);
    },
    [listener]
  );

  const claim = useCallback(() => {
    document.addEventListener('touchmove', listener, { passive: false });
  }, [listener]);

  const release = useCallback(() => {
    document.removeEventListener('touchmove', listener);
  }, [listener]);

  return { claim, release };
}
