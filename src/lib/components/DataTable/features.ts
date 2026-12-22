import type { ReactNode } from 'react';

import {
  columnFilteringFeature,
  columnOrderingFeature,
  columnResizingFeature,
  columnSizingFeature,
  columnVisibilityFeature,
  createExpandedRowModel,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_includesString,
  metaHelper,
  rowExpandingFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_text,
  tableFeatures,
} from '@tanstack/react-table';

type DataTableCellEditorProps = {
  value: unknown;
  row: {
    id: string;
    index: number;
    depth: number;
    original: unknown;
    getValue: (columnId: string) => unknown;
  };
  column: { id: string };
  onSave: (value: unknown) => void;
  onCancel: () => void;
};

type DataTableColumnMeta = {
  sortable?: boolean;
  width?: number | string;
  fixed?: 'left' | 'right';
  resizable?: boolean;
  hideable?: boolean;
  filterable?: boolean;
  filters?: { text: ReactNode; value: unknown }[];
  excludeFromExport?: boolean;
  editor?:
    | false
    | 'text'
    | 'number'
    | ((props: DataTableCellEditorProps) => ReactNode);
};

const dataTableFeatures = tableFeatures({
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
  rowSelectionFeature,
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, text: sortFn_text },
  rowExpandingFeature,
  expandedRowModel: createExpandedRowModel(),
  columnVisibilityFeature,
  columnOrderingFeature,
  columnFilteringFeature,
  filteredRowModel: createFilteredRowModel(),
  filterFns: { includesString: filterFn_includesString },
  columnSizingFeature,
  columnResizingFeature,
  columnMeta: metaHelper<DataTableColumnMeta>(),
});

export { dataTableFeatures };
export type { DataTableCellEditorProps, DataTableColumnMeta };
