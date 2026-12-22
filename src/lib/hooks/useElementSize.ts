import type { RefCallback } from 'react';

import { useCallback, useRef, useState } from 'react';

import { connectResizeObserver } from '../utils/connect-resize-observer';

type ElementSize = {
  width: number;
  height: number;
};

type UseElementSizeOptions = {
  box?: ResizeObserverBoxOptions;
  enabled?: boolean;
};

type UseElementSizeResult<T extends Element = Element> = [
  ref: RefCallback<T>,
  size: ElementSize,
];

const ZERO: ElementSize = { width: 0, height: 0 };

export function useElementSize<T extends Element = Element>(
  options?: UseElementSizeOptions
): UseElementSizeResult<T> {
  const { box = 'content-box', enabled = true } = options ?? {};
  const [size, setSize] = useState<ElementSize>(ZERO);
  const observerRef = useRef<ResizeObserver | null>(null);
  const lastRef = useRef<ElementSize>(ZERO);

  const ref = useCallback<RefCallback<T>>(
    (node) => {
      const watching = connectResizeObserver({
        observerRef,
        node,
        box,
        enabled,
        onEntry: (first) => {
          const borderBox =
            box === 'border-box' && first.borderBoxSize.length > 0
              ? first.borderBoxSize[0]
              : undefined;
          const next = borderBox
            ? { width: borderBox.inlineSize, height: borderBox.blockSize }
            : { width: first.contentRect.width, height: first.contentRect.height };
          if (
            lastRef.current.width === next.width &&
            lastRef.current.height === next.height
          ) {
            return;
          }
          lastRef.current = next;
          setSize(next);
        },
      });
      if (!watching) {
        lastRef.current = ZERO;
        setSize((prev) => (prev.width === 0 && prev.height === 0 ? prev : ZERO));
      }
    },
    [box, enabled]
  );

  return [ref, size];
}

export type { ElementSize, UseElementSizeOptions, UseElementSizeResult };
