import type { ReactNode } from 'react';
import type { Row, RowData } from '@tanstack/react-table';

import type { Direction } from '../../utils/direction';

import type { DataTableColumnDef } from './DataTable';
import type { DataTableState } from './use-data-table-state';

import { useDeferredValue, useMemo } from 'react';
import { useTable } from '@tanstack/react-table';

import { dataTableFeatures } from './features';
import { applyColumnFilters } from './filters';

type ColumnFlags = {
  sortable: boolean;
  resizable: boolean;
  filterable: boolean;
};

function resolveColumn<TData extends RowData>(
  column: DataTableColumnDef<TData>,
  flags: ColumnFlags
): DataTableColumnDef<TData> {
  const resolved: DataTableColumnDef<TData> = {
    ...column,
    enableSorting:
      column.enableSorting ?? column.meta?.sortable ?? flags.sortable,
    enableResizing: column.enableResizing ?? column.meta?.resizable ?? true,
    enableHiding: column.enableHiding ?? column.meta?.hideable !== false,
    enableColumnFilter:
      column.enableColumnFilter ?? column.meta?.filterable ?? flags.filterable,
    filterFn: column.filterFn ?? 'includesString',
    size:
      flags.resizable && typeof column.meta?.width === 'number'
        ? column.meta.width
        : column.size,
  };
  if ('columns' in resolved && resolved.columns) {
    return {
      ...resolved,
      columns: resolved.columns.map((child) => resolveColumn(child, flags)),
    };
  }
  return resolved;
}

type DataTableEngineOptions<TData extends RowData> = {
  columns: DataTableColumnDef<TData>[];
  data: TData[];
  sortable: boolean;
  resizable: boolean;
  filterable: boolean;
  pageSize: number | undefined;
  manual: boolean;
  getRowId: ((row: TData, index: number) => string) | undefined;
  getRowCanExpand:
    | ((row: Row<typeof dataTableFeatures, TData>) => boolean)
    | undefined;
  renderExpandedRow:
    | ((row: Row<typeof dataTableFeatures, TData>) => ReactNode)
    | undefined;
  subRowsKey: string;
  dir: Direction;
  state: DataTableState;
};

export function useDataTableEngine<TData extends RowData>({
  columns,
  data,
  sortable,
  resizable,
  filterable,
  pageSize,
  manual,
  getRowId,
  getRowCanExpand,
  renderExpandedRow,
  subRowsKey,
  dir,
  state,
}: DataTableEngineOptions<TData>) {
  const {
    sorting,
    setSorting,
    rowSelection,
    setRowSelection,
    page,
    setPage,
    expanded,
    setExpanded,
    columnVisibility,
    setColumnVisibility,
    columnOrder,
    setColumnOrder,
    filters,
    setFilters,
  } = state;

  const resolvedPageSize = pageSize ?? Number.POSITIVE_INFINITY;

  const expandable =
    getRowCanExpand !== undefined || renderExpandedRow !== undefined;

  const treeMode =
    getRowCanExpand === undefined &&
    renderExpandedRow === undefined &&
    data.some((row) => {
      const children = (row as Record<string, unknown>)[subRowsKey];
      return Array.isArray(children) && children.length > 0;
    });

  const tableColumns = useMemo(
    () =>
      columns.map((column) =>
        resolveColumn(column, { sortable, resizable, filterable })
      ),
    [columns, sortable, resizable, filterable]
  );

  const deferredFilters = useDeferredValue(filters);
  const deferredSorting = useDeferredValue(sorting);
  const menuFilteredData = useMemo(
    () => applyColumnFilters(data, columns, deferredFilters),
    [data, columns, deferredFilters]
  );
  const tableData = manual ? data : menuFilteredData;

  const setColumnFilter = (columnId: string, values: unknown[]) => {
    setFilters((prev) =>
      values.length === 0
        ? Object.fromEntries(
            Object.entries(prev).filter(([key]) => key !== columnId)
          )
        : { ...prev, [columnId]: values }
    );
  };

  const table = useTable({
    features: dataTableFeatures,
    columns: tableColumns,
    data: tableData,
    getRowId,
    getSubRows: treeMode
      ? (originalRow) =>
          (originalRow as Record<string, unknown>)[subRowsKey] as
            | readonly TData[]
            | undefined
      : undefined,
    state: {
      sorting: manual ? sorting : deferredSorting,
      rowSelection,
      pagination: { pageIndex: page - 1, pageSize: resolvedPageSize },
      expanded,
      columnVisibility,
      columnOrder,
    },
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    onExpandedChange: setExpanded,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnOrderChange: setColumnOrder,
    manualSorting: manual,
    manualPagination: manual,
    getRowCanExpand:
      getRowCanExpand ??
      (renderExpandedRow !== undefined ? () => true : undefined),
    enableColumnFilters: filterable,
    enableColumnResizing: resizable,
    columnResizeMode: 'onChange',
    columnResizeDirection: dir,
    defaultColumn: { size: undefined },
    onPaginationChange: (updater) => {
      const next =
        typeof updater === 'function'
          ? updater({ pageIndex: page - 1, pageSize: resolvedPageSize })
          : updater;
      setPage(Math.max(1, next.pageIndex + 1));
    },
  });

  return { table, tableData, expandable, setColumnFilter };
}
