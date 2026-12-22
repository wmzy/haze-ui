import type { RefCallback, RefObject } from 'react';

import { useCallback, useEffect, useRef, useState } from 'react';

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
  const onOutsideRef = useRef(onOutside);
  const ignoreRef = useRef(ignore);
  useEffect(() => {
    onOutsideRef.current = onOutside;
    ignoreRef.current = ignore;
  });

  useEffect(() => {
    if (!enabled || element === null) return;
    const isIgnored = (target: EventTarget | null): boolean => {
      const refs = ignoreRef.current;
      if (!refs) return false;
      for (const ref of refs) {
        if (ref.current && target instanceof Node && ref.current.contains(target)) {
          return true;
        }
      }
      return false;
    };
    const onPointerDown = (event: PointerEvent) => {
      const path = event.composedPath();
      const inside = path.includes(element);
      if (!inside && !isIgnored(event.target)) {
        onOutsideRef.current(event);
      }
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
