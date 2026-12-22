import type { RefObject } from 'react';

import type { VirtualListHandle } from '../components/VirtualList';

import { useEffect } from 'react';

type UseHighlightScrollOptions = {
  shown: boolean;
  highlightIndex: number;
  virtualized: boolean;
  listRef?: RefObject<VirtualListHandle | null>;
  rowRef: RefObject<HTMLDivElement | null>;
};

export function useHighlightScroll({
  shown,
  highlightIndex,
  virtualized,
  listRef,
  rowRef,
}: UseHighlightScrollOptions): void {
  useEffect(() => {
    if (!shown || highlightIndex < 0) return;
    if (virtualized) {
      listRef?.current?.scrollToIndex(highlightIndex, 'auto');
      return;
    }
    const row = rowRef.current;
    if (row && typeof row.scrollIntoView === 'function') {
      row.scrollIntoView({ block: 'nearest' });
    }
  }, [virtualized, shown, highlightIndex, listRef, rowRef]);
}
