import type {
  ColumnOrderState,
  ColumnVisibilityState,
  ExpandedState,
  RowSelectionState,
  SortingState,
} from '@tanstack/react-table';
import type { Control, ControlOrValue } from 'react-use-control';

import type { DataTableFiltersState } from './filters';

import { useControl, useThru, watch, isControl } from 'react-use-control';

type DataTableStateInputs = {
  sorting: ControlOrValue<SortingState> | undefined;
  rowSelection: ControlOrValue<RowSelectionState> | undefined;
  page: ControlOrValue<number> | undefined;
  expanded: ControlOrValue<ExpandedState> | undefined;
  columnVisibility: ControlOrValue<ColumnVisibilityState> | undefined;
  filters: ControlOrValue<DataTableFiltersState> | undefined;
  onSortChange: ((sorting: SortingState) => void) | undefined;
  onPageChange: ((page: number) => void) | undefined;
  onColumnOrderChange: ((order: ColumnOrderState) => void) | undefined;
  onFiltersChange: ((filters: DataTableFiltersState) => void) | undefined;
};

export function useDataTableState({
  sorting: sortingControl,
  rowSelection: rowSelectionControl,
  page: pageControl,
  expanded: expandedControl,
  columnVisibility: columnVisibilityControl,
  filters: filtersControl,
  onSortChange,
  onPageChange,
  onColumnOrderChange,
  onFiltersChange,
}: DataTableStateInputs) {
  const sortingControlled = isControl(sortingControl);
  const [sorting, setSorting] = useControl<SortingState>(
    useThru(
      sortingControlled ? sortingControl : undefined,
      watch((next) => onSortChange?.(next))
    ),
    sortingControlled ? [] : sortingControl ?? []
  );
  const [rowSelection, setRowSelection] = useControl<RowSelectionState>(
    rowSelectionControl,
    {}
  );
  const pageControlled = isControl(pageControl);
  const [page, setPage, pageCtrl] = useControl<number>(
    useThru(
      pageControlled ? pageControl : undefined,
      watch((next) => onPageChange?.(next))
    ),
    pageControlled ? 1 : pageControl ?? 1
  );
  const [expanded, setExpanded] = useControl<ExpandedState>(
    expandedControl,
    {}
  );
  const [columnVisibility, setColumnVisibility] =
    useControl<ColumnVisibilityState>(columnVisibilityControl, {});
  const [columnOrder, setColumnOrder] = useControl<ColumnOrderState>(
    useThru(undefined, watch((next) => onColumnOrderChange?.(next))),
    []
  );
  const filtersControlled = isControl(filtersControl);
  const [filters, setFilters] = useControl<DataTableFiltersState>(
    useThru(
      filtersControlled
        ? (filtersControl as Control<DataTableFiltersState>)
        : undefined,
      watch((next) => onFiltersChange?.(next))
    ),
    filtersControlled ? {} : filtersControl ?? {}
  );

  return {
    sorting,
    setSorting,
    rowSelection,
    setRowSelection,
    page,
    setPage,
    pageCtrl,
    expanded,
    setExpanded,
    columnVisibility,
    setColumnVisibility,
    columnOrder,
    setColumnOrder,
    filters,
    setFilters,
  };
}

export type DataTableState = ReturnType<typeof useDataTableState>;
