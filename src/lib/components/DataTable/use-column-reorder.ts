import type { Header, HeaderGroup, RowData } from '@tanstack/react-table';
import type { RefObject } from 'react';

import type { ColumnReorderKit } from './data-table-header';
import type { DataTableState } from './use-data-table-state';

import { useEffect, useRef, useState } from 'react';

import { dataTableFeatures } from './features';

function arrayMove<T>(array: readonly T[], from: number, to: number): T[] {
  const next = array.slice();
  const [moved] = next.splice(from, 1);
  if (moved === undefined) return next;
  next.splice(to, 0, moved);
  return next;
}

export function useColumnReorder<TData extends RowData>({
  columnReorderable,
  headerGroups,
  leafHeaders,
  setColumnOrder,
  rootRef,
}: {
  columnReorderable: boolean;
  headerGroups: HeaderGroup<typeof dataTableFeatures, TData>[];
  leafHeaders: Header<typeof dataTableFeatures, TData>[];
  setColumnOrder: DataTableState['setColumnOrder'];
  rootRef: RefObject<HTMLDivElement | null>;
}) {
  const reorderActive = columnReorderable && headerGroups.length === 1;
  useEffect(() => {
    if (!columnReorderable || headerGroups.length <= 1) return;
    console.warn(
      'DataTable: columnReorderable does not support grouped (nested) headers — rendering without column reordering.'
    );
  }, [columnReorderable, headerGroups.length]);

  const [reorderKit, setReorderKit] = useState<ColumnReorderKit | null>(null);
  useEffect(() => {
    if (!reorderActive) return;
    let cancelled = false;
    void import('./column-reorder').then(
      (kit) => {
        if (!cancelled) setReorderKit(kit);
      },
      () => undefined
    );
    return () => {
      cancelled = true;
    };
  }, [reorderActive]);

  const leafIds = leafHeaders.map((header) => header.column.id);

  const moveColumn = (from: number, to: number) => {
    if (from === to || from < 0 || to < 0 || to >= leafIds.length) return;
    setColumnOrder(arrayMove(leafIds, from, to));
  };

  const reorderFocusRef = useRef<string | null>(null);
  useEffect(() => {
    const columnId = reorderFocusRef.current;
    if (!columnId) return;
    reorderFocusRef.current = null;
    const grip = rootRef.current?.querySelector(
      `[data-reorder-handle="${CSS.escape(columnId)}"]`
    );
    if (grip instanceof HTMLElement && document.activeElement !== grip) {
      grip.focus();
    }
  });

  return { reorderActive, reorderKit, leafIds, moveColumn, reorderFocusRef };
}
