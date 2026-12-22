import type { ReactTable, RowData } from '@tanstack/react-table';

import { useEffect, useRef } from 'react';

import { dataTableFeatures } from './features';

export function useSelectAll<TData extends RowData>(
  table: ReactTable<typeof dataTableFeatures, TData>
) {
  const selectAllRef = useRef<HTMLSpanElement>(null);
  const indeterminate =
    table.getIsSomeRowsSelected() && !table.getIsAllRowsSelected();
  useEffect(() => {
    const input = selectAllRef.current?.querySelector('input');
    if (input) input.indeterminate = indeterminate;
  });
  return selectAllRef;
}
