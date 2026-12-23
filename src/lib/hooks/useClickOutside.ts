import type { RefCallback, RefObject } from 'react';

import { useCallback, useEffect, useEffectEvent, useState } from 'react';

type UseClickOutsideOptions = {
  enabled?: boolean;
  ignore?: (RefObject<Element | null>)[];
};

export function useClickOutside<T extends Element>(
  onOutside: (event: PointerEvent) => void,
  options: UseClickOutsideOptions = {}
): RefCallback<T> {
  const { enabled = true, ignore } = options;
  const [element, setElement] = useState<T | null>(null);

  const handlePointerDown = useEffectEvent((event: PointerEvent) => {
    if (element === null) return;
    const path = event.composedPath();
    if (path.includes(element)) return;
    for (const ref of ignore ?? []) {
      if (ref.current && event.target instanceof Node && ref.current.contains(event.target)) {
        return;
      }
    }
    onOutside(event);
  });

  useEffect(() => {
    if (!enabled || element === null) return;
    const onPointerDown = (event: PointerEvent) => {
      handlePointerDown(event);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [enabled, element]);

  const ref = useCallback((node: T | null) => {
    setElement(node);
  }, []);

  return ref;
}

export type { UseClickOutsideOptions };
