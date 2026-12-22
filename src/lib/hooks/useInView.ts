import type { RefCallback } from 'react';

import { useCallback, useEffect, useRef, useState } from 'react';

type UseInViewOptions = IntersectionObserverInit & {
  once?: boolean;
};

export function useInView<T extends Element>(
  options: UseInViewOptions = {}
): [RefCallback<T>, boolean] {
  const { once = false, root, rootMargin, threshold } = options;
  const [element, setElement] = useState<T | null>(null);
  const [inView, setInView] = useState(false);
  const frozenRef = useRef(false);

  useEffect(() => {
    if (element === null) return;
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            if (!frozenRef.current) setInView(true);
            if (once) {
              frozenRef.current = true;
              observer.disconnect();
            }
          } else if (!once) {
            setInView(false);
          }
        }
      },
      { root, rootMargin, threshold }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [element, once, root, rootMargin, threshold]);

  const ref = useCallback((node: T | null) => {
    setElement(node);
  }, []);

  return [ref, inView];
}

export type { UseInViewOptions };
