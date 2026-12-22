import { useEffect, useRef } from 'react';

export function useEndSentinel({
  virtual,
  onEndReached,
  endReachedThreshold,
  stickyHeader,
  loading,
  rowCount,
}: {
  virtual: boolean;
  onEndReached: (() => void) | undefined;
  endReachedThreshold: number | undefined;
  stickyHeader: boolean;
  loading: boolean;
  rowCount: number;
}) {
  const endSentinelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (virtual || onEndReached === undefined) return;
    const sentinel = endSentinelRef.current;
    if (!sentinel) return;
    const root = stickyHeader
      ? sentinel.closest<HTMLElement>('[data-slot="scroll-area"]')
      : null;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) onEndReached();
      },
      { root, rootMargin: `${endReachedThreshold ?? 200}px 0px` }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [virtual, onEndReached, endReachedThreshold, stickyHeader, loading, rowCount]);

  return endSentinelRef;
}
