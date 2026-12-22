import type { RefCallback } from 'react';

import { useCallback, useRef, useState } from 'react';

import { connectResizeObserver } from '../utils/connect-resize-observer';

type UseResizeObserverOptions = {
  box?: ResizeObserverBoxOptions;
  enabled?: boolean;
};

type UseResizeObserverResult = UseResizeObserverResultWithT;

type UseResizeObserverResultWithT<T extends Element = Element> = [
  ref: RefCallback<T>,
  entry: ResizeObserverEntry | null,
];

export function useResizeObserver<T extends Element = Element>(
  options?: UseResizeObserverOptions
): UseResizeObserverResultWithT<T> {
  const { box = 'content-box', enabled = true } = options ?? {};
  const [entry, setEntry] = useState<ResizeObserverEntry | null>(null);
  const observerRef = useRef<ResizeObserver | null>(null);

  const ref = useCallback<RefCallback<T>>(
    (node) => {
      connectResizeObserver({
        observerRef,
        node,
        box,
        enabled,
        onEntry: setEntry,
      });
    },
    [box, enabled]
  );

  return [ref, entry];
}

export type {
  UseResizeObserverOptions,
  UseResizeObserverResult,
  UseResizeObserverResultWithT,
};
