import { useEffect } from 'react';

import { useLatest } from '../hooks/useLatest';

export function useFocusWhenShown(
  shown: boolean,
  getTarget: () => HTMLElement | null | undefined
): void {
  const latestTarget = useLatest(getTarget);
  useEffect(() => {
    if (shown) latestTarget.current()?.focus();
  }, [shown, latestTarget]);
}
