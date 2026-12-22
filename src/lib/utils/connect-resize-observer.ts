import type { RefObject } from 'react';

type ConnectResizeObserverOptions = {
  observerRef: RefObject<ResizeObserver | null>;
  node: Element | null;
  box: ResizeObserverBoxOptions;
  enabled: boolean;
  onEntry: (entry: ResizeObserverEntry) => void;
};

export function connectResizeObserver({
  observerRef,
  node,
  box,
  enabled,
  onEntry,
}: ConnectResizeObserverOptions): boolean {
  observerRef.current?.disconnect();
  observerRef.current = null;

  if (!node || !enabled || typeof globalThis.ResizeObserver !== 'function') {
    return false;
  }

  const observer = new globalThis.ResizeObserver((entries) => {
    const first = entries[0];
    if (first) onEntry(first);
  });
  observer.observe(node, { box });
  observerRef.current = observer;
  return true;
}
