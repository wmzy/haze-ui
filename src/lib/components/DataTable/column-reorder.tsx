import type { ReactNode } from 'react';

import { horizontalListSortingStrategy } from '../../utils/sortable-shared';
import { SortableItem, SortableRegion } from '../../utils/sortable';


type ColumnReorderRegionProps = {
  ids: string[];
  onMove: (from: number, to: number) => void;
  children: ReactNode;
};

export function ColumnReorderRegion({
  ids,
  onMove,
  children,
}: ColumnReorderRegionProps) {
  return (
    <SortableRegion
      ids={ids}
      strategy={horizontalListSortingStrategy}
      onMove={onMove}
    >
      {children}
    </SortableRegion>
  );
}

export { SortableItem as ColumnReorderItem };
