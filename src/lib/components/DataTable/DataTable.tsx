import type {
  ComponentPropsWithoutRef,
  Dispatch,
  MouseEvent,
  ReactNode,
  Ref,
  SetStateAction,
} from 'react';
import type { ControlOrValue } from 'react-use-control';
import type {
  ColumnDef,
  ColumnOrderState,
  ColumnVisibilityState,
  ExpandedState,
  Row,
  RowData,
  RowSelectionState,
  SortingState,
} from '@tanstack/react-table';

import type { DataTableCellEditorProps, DataTableColumnMeta } from './features';
import type { DataTableRowsView } from './data-table-rows';
import type { NavCell } from './use-cell-navigation';

import type { VirtualListHandle } from '../VirtualList';

import type { DataTableFiltersState } from './filters';

import { useCallback, useId, useRef, useState } from 'react';

import { useDirection } from '../../utils/direction';
import { useMergedRefs } from '../../utils/refs';
import { useViewTransitionUpdate } from '../../utils/view-transition';

import { useStrings } from '../LocaleProvider';

import { TableClassNamesProvider } from '../Table/TableContext';
import { baseStyle as tableBase } from '../Table/table-styles';

import { resolveColumnLayout } from './column-layout';
import { renderDataTableBody } from './data-table-body';
import { renderDataTableChrome } from './data-table-chrome';
import { renderDataTableHeader } from './data-table-header';
import { fixedLayout, root, sizeLg, sizeSm } from './data-table-styles';
import { SELECTION_NAV_ID } from './data-table-shared';
import { dataTableFeatures } from './features';
import { useCellNavigation } from './use-cell-navigation';
import { useColumnReorder } from './use-column-reorder';
import { useDataTableEngine } from './use-data-table-engine';
import { useDataTableState } from './use-data-table-state';
import { useEndSentinel } from './use-end-sentinel';
import { useSelectAll } from './use-select-all';
import { useVirtualWindow } from './use-virtual-window';

type DataTableVirtualized =
  | boolean
  | {
      rowHeight: number;
      overscan?: number;
    };

type DataTableColumnDef<TData extends RowData> = ColumnDef<
  typeof dataTableFeatures,
  TData
> & {
  size?: number;
  meta?: {
    filterFn?: (
      row: TData,
      filterValue: unknown[],
      rowValue: unknown
    ) => boolean;
  };
};

type DataTableSummaryCell<TData extends RowData = RowData> =
  | string
  | number
  | undefined
  | ((rows: Row<typeof dataTableFeatures, TData>[]) => ReactNode);

type DataTableSummary<TData extends RowData = RowData> = {
  label?: string;
  cells: DataTableSummaryCell<TData>[];
};

type DataTableClassNames = {
  wrapper?: string;
  header?: string;
  toolbar?: string;
  footer?: string;
  body?: string;
  row?: string;
  cell?: string;
  summary?: string;
}

type DataTableProps<TData extends RowData> = {
  columns: DataTableColumnDef<TData>[];
  data: TData[];
  sortable?: boolean;
  selectable?: boolean;
  rowSelection?: ControlOrValue<RowSelectionState>;
  sorting?: ControlOrValue<SortingState>;
  pageSize?: number;
  page?: ControlOrValue<number>;
  /** Animate sort/filter/expand row reflows through the View Transitions API. */
  viewTransition?: boolean;
  manual?: boolean;
  pageCount?: number;
  onPageChange?: (page: number) => void;
  onSortChange?: (sorting: SortingState) => void;
  loading?: boolean;
  stickyHeader?: boolean;
  virtualized?: DataTableVirtualized;
  getRowId?: (row: TData, index: number) => string;
  onRowClick?: (row: TData, event: MouseEvent<HTMLTableRowElement>) => void;
  empty?: ReactNode;
  resizable?: boolean;
  expanded?: ControlOrValue<ExpandedState>;
  getRowCanExpand?: (row: Row<typeof dataTableFeatures, TData>) => boolean;
  renderExpandedRow?: (row: Row<typeof dataTableFeatures, TData>) => ReactNode;
  subRowsKey?: string;
  columnVisibility?: ControlOrValue<ColumnVisibilityState>;
  columnToggle?: boolean;
  filterable?: boolean;
  filters?: ControlOrValue<DataTableFiltersState>;
  onFiltersChange?: (filters: DataTableFiltersState) => void;
  summary?: (
    rows: Row<typeof dataTableFeatures, TData>[]
  ) => DataTableSummary<TData>[];
  stickyFooter?: boolean;
  editable?: boolean;
  onCellEdit?: (
    rowId: string,
    columnId: string,
    nextValue: unknown,
    prevValue: unknown
  ) => void;
  toolbar?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  columnReorderable?: boolean;
  onColumnOrderChange?: (order: ColumnOrderState) => void;
  onEndReached?: () => void;
  endReachedThreshold?: number;
  classNames?: DataTableClassNames;
  className?: string;
  ref?: Ref<HTMLDivElement>;
} & Omit<ComponentPropsWithoutRef<'table'>, 'children' | 'summary'>;

export default function DataTable<TData extends RowData>({
  columns,
  data,
  sortable = false,
  selectable = false,
  rowSelection: rowSelectionControl,
  sorting: sortingControl,
  pageSize,
  page: pageControl,
  viewTransition = false,
  manual = false,
  pageCount,
  onPageChange,
  onSortChange,
  loading = false,
  stickyHeader = false,
  virtualized,
  getRowId,
  onRowClick,
  empty,
  resizable = false,
  expanded: expandedControl,
  getRowCanExpand,
  renderExpandedRow,
  subRowsKey = 'subRows',
  columnVisibility: columnVisibilityControl,
  columnToggle = false,
  filterable = false,
  filters: filtersControl,
  onFiltersChange,
  summary,
  stickyFooter = false,
  editable = false,
  onCellEdit,
  toolbar: toolbarSlot,
  size: density = 'md',
  columnReorderable = false,
  onColumnOrderChange,
  onEndReached,
  endReachedThreshold,
  classNames,
  className,
  ref,
  ...rest
}: DataTableProps<TData>) {
  const state = useDataTableState({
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
  });
  const { pageCtrl, filters, setColumnOrder } = state;
  const runViewTransition = useViewTransitionUpdate(viewTransition);
  const withViewTransition = useCallback(
    <T,>(setter: Dispatch<SetStateAction<T>>): Dispatch<SetStateAction<T>> => {
      if (!viewTransition) return setter;
      return (action) => {
        runViewTransition(() => {
          setter(action);
        });
      };
    },
    [runViewTransition, viewTransition]
  );
  const engineState = {
    ...state,
    setSorting: withViewTransition(state.setSorting),
    setFilters: withViewTransition(state.setFilters),
    setExpanded: withViewTransition(state.setExpanded),
    setPage: withViewTransition(state.setPage),
  };
  const [editingCell, setEditingCell] = useState<NavCell | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const setRootRef = useMergedRefs(rootRef, ref);
  const virtualListRef = useRef<VirtualListHandle | null>(null);

  const dir = useDirection();
  const instanceId = useId();
  const strings = useStrings('dataTable');

  const densityClass =
    density === 'sm' ? sizeSm : density === 'lg' ? sizeLg : undefined;

  const { table, tableData, expandable, setColumnFilter } =
    useDataTableEngine({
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
      state: engineState,
    });

  const selectAllRef = useSelectAll(table);

  const virtualWindow = useVirtualWindow({ virtualized, density });
  const { virtual } = virtualWindow;

  const headerGroups = table.getHeaderGroups();
  const leafHeaders = table.getLeafHeaders();
  const columnCount = leafHeaders.length + (selectable ? 1 : 0);
  const rows = table.getRowModel().rows;

  const {
    reorderActive,
    reorderKit,
    leafIds,
    moveColumn,
    reorderFocusRef,
  } = useColumnReorder({
    columnReorderable,
    headerGroups,
    leafHeaders,
    setColumnOrder,
    rootRef,
  });

  const endSentinelRef = useEndSentinel({
    virtual,
    onEndReached,
    endReachedThreshold,
    stickyHeader,
    loading,
    rowCount: rows.length,
  });

  const layout = resolveColumnLayout({
    table,
    leafHeaders,
    selectable,
    resizable,
    virtual,
  });

  const navColumnIds = [
    ...(selectable ? [SELECTION_NAV_ID] : []),
    ...leafHeaders.map((header) => header.column.id),
  ];
  const navRowIds = rows.map((row) => row.id);

  const { isNavCellActive, handleNavKeyDown, setActiveCell } =
    useCellNavigation({
      navRowIds,
      navColumnIds,
      rootRef,
      virtual,
      scrollToIndex: (index) => virtualListRef.current?.scrollToIndex(index),
      setEditingCell,
    });

  const handleRowClick = onRowClick
    ? (row: TData, event: MouseEvent<HTMLTableRowElement>) => {
        if (
          event.target instanceof Element &&
          event.target.closest('button, input, select, textarea, a')
        ) {
          return;
        }
        onRowClick(row, event);
      }
    : undefined;

  const header = renderDataTableHeader({
    table,
    headerGroups,
    selectable,
    sticky: stickyHeader,
    checkCellStyle: layout.checkCellStyle,
    selectionFixedSpec: layout.selectionFixedSpec,
    fixedById: layout.fixedById,
    selectAllRef,
    selectAllLabel: strings.selectAll,
    resizable,
    nudgeColumnSize: layout.nudgeColumnSize,
    filters,
    setColumnFilter,
    reorderActive,
    reorderKit,
    leafIds,
    moveColumn,
    reorderFocusRef,
  });

  const rowsView: DataTableRowsView<TData> = {
    table,
    selectable,
    leafHeaders,
    checkCellStyle: layout.checkCellStyle,
    selectionFixedSpec: layout.selectionFixedSpec,
    fixedById: layout.fixedById,
    rowClassName: classNames?.row,
    handleRowClick,
    isNavCellActive,
    setActiveCell,
    handleNavKeyDown,
    editable,
    editingCell,
    setEditingCell,
    onCellEdit,
    renderExpandedRow,
    instanceId,
    columnCount,
    viewTransition,
    empty,
    filterPlaceholder: strings.filterPlaceholder,
  };

  const keyboardHintId = `${instanceId}-keyboard-nav`;

  const nativeTable = (content: ReactNode) => (
    <table
      data-slot="table"
      x-class={[tableBase, densityClass, virtual && fixedLayout]}
      {...rest}
    >
      {content}
    </table>
  );

  // eslint-disable-next-line react-hooks/refs -- the ref objects are forwarded into the render function for JSX ref props and event-time access only (viewport measuring, scroll-to-index, the end-reached observer), the same contract a JSX ref prop carries.
  const body = renderDataTableBody({
    nativeTable,
    ...virtualWindow,
    expandable,
    virtualListRef,
    onEndReached,
    endReachedThreshold,
    stickyHeader,
    endSentinelRef,
    loading,
    pageSize,
    rows,
    colgroup: layout.colgroup,
    header,
    densityClass,
    rowsView,
    filterable,
    summary,
    stickyFooter,
    summaryClassName: classNames?.summary,
    rowClassName: classNames?.row,
  });

  const tableContent = renderDataTableChrome(
    {
      hintId: keyboardHintId,
      reorderActive,
      editable,
      classNames,
      toolbar: toolbarSlot,
      table,
      columnToggle,
      columnsLabel: strings.columns,
      pagination:
        pageSize === undefined
          ? undefined
          : {
              page: pageCtrl,
              pageSize,
              manual,
              pageCount,
              dataLength: tableData.length,
            },
    },
    body
  );

  return (
    <TableClassNamesProvider
      value={{
        head: classNames?.header,
        body: classNames?.body,
        cell: classNames?.cell,
      }}
    >
    <div
      ref={setRootRef}
      data-slot="data-table"
      aria-describedby={keyboardHintId}
      x-class={[root, classNames?.wrapper, className]}
    >
      {reorderKit !== null && reorderActive ? (
        <reorderKit.ColumnReorderRegion ids={leafIds} onMove={moveColumn}>
          {tableContent}
        </reorderKit.ColumnReorderRegion>
      ) : (
        tableContent
      )}
    </div>
    </TableClassNamesProvider>
  );
}

export type {
  DataTableProps,
  DataTableClassNames,
  DataTableColumnDef,
  DataTableColumnMeta,
  DataTableVirtualized,
  DataTableSummary,
  DataTableSummaryCell,
  DataTableCellEditorProps,
};

export type { DataTableFiltersState } from './filters';
