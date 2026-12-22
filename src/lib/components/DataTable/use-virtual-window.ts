import type { DataTableVirtualized } from './DataTable';

import { useEffect, useRef, useState } from 'react';

const VIRTUAL_ROW_HEIGHTS = { sm: 23, md: 34, lg: 39 } as const;

export function useVirtualWindow({
  virtualized,
  density,
}: {
  virtualized: DataTableVirtualized | undefined;
  density: 'sm' | 'md' | 'lg';
}) {
  const virtual = virtualized === true || typeof virtualized === 'object';
  const rowHeight =
    typeof virtualized === 'object'
      ? virtualized.rowHeight
      : VIRTUAL_ROW_HEIGHTS[density];
  const overscan =
    typeof virtualized === 'object' ? virtualized.overscan : undefined;

  const virtualAreaRef = useRef<HTMLDivElement>(null);
  const [viewportHeight, setViewportHeight] = useState(0);
  useEffect(() => {
    if (!virtual) return;
    const area = virtualAreaRef.current;
    const thead = area?.querySelector('thead');
    if (!area || !thead) return;
    const measure = () => {
      const areaHeight = Math.floor(area.getBoundingClientRect().height);
      const headerHeight = Math.floor(thead.getBoundingClientRect().height);
      setViewportHeight(Math.max(rowHeight, areaHeight - headerHeight));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(area);
    observer.observe(thead);
    return () => observer.disconnect();
  }, [virtual, rowHeight]);

  return { virtual, rowHeight, overscan, virtualAreaRef, viewportHeight };
}
