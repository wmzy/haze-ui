import { useCallback, useEffect, useRef, useState } from 'react';

type PendingFocusController<T> = {
  request: (pending: T) => void;
  attemptNow: (pending: T) => boolean;
  clear: () => void;
};

export function usePendingFocus<T>(
  attempt: (pending: T) => boolean
): PendingFocusController<T> {
  const pendingRef = useRef<T | null>(null);
  const [, requestCommit] = useState(0);

  useEffect(() => {
    const pending = pendingRef.current;
    if (pending === null) return;
    if (attempt(pending)) pendingRef.current = null;
  });

  const request = useCallback((pending: T) => {
    pendingRef.current = pending;
    requestCommit((commit) => commit + 1);
  }, []);

  const clear = useCallback(() => {
    pendingRef.current = null;
  }, []);

  const attemptNow = useCallback(
    (pending: T) => attempt(pending),
    [attempt]
  );

  return { request, attemptNow, clear };
}
