import type {
  ColumnVisibilityState,
  RowData,
} from '@tanstack/react-table';

import type { DataTableColumnDef } from './DataTable';
import type { DataTableFiltersState } from './filters';

import {
  cellValue,
  columnIdOf,
  leafColumnDefs,
} from './data-table-shared';
import { applyColumnFilters } from './filters';

type DataTableCsvOptions = {
  bom?: boolean;
  columnVisibility?: ColumnVisibilityState;
  filters?: DataTableFiltersState;
};

function exportableColumn<TData extends RowData>(
  def: DataTableColumnDef<TData>,
  visibility: ColumnVisibilityState | undefined
): boolean {
  if (def.meta?.excludeFromExport) return false;
  if (!('accessorKey' in def) && !('accessorFn' in def)) return false;
  return visibility?.[columnIdOf(def)] !== false;
}

function csvCellText(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (value instanceof Date) return value.toISOString();
  if (
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean' ||
    typeof value === 'bigint'
  ) {
    return String(value);
  }
  if (typeof value === 'function' || typeof value === 'symbol') return '';
  return JSON.stringify(value);
}

function csvEscape(text: string): string {
  return /["\r\n,]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function dataTableToCsv<TData extends RowData>(
  rows: TData[],
  columns: DataTableColumnDef<TData>[],
  options?: DataTableCsvOptions
): string {
  const leaves = leafColumnDefs(columns).filter((column) =>
    exportableColumn(column, options?.columnVisibility)
  );
  if (leaves.length === 0) return '';

  const header = leaves
    .map((column) =>
      csvEscape(
        csvCellText(
          typeof column.header === 'string'
            ? column.header
            : columnIdOf(column)
        )
      )
    )
    .join(',');

  const lines = applyColumnFilters(rows, columns, options?.filters).map(
    (row) =>
      leaves
        .map((column) => csvEscape(csvCellText(cellValue(column, row))))
        .join(',')
  );

  const bom = options?.bom === false ? '' : '\uFEFF';
  return `${bom}${[header, ...lines].join('\r\n')}`;
}

export { dataTableToCsv };
export type { DataTableCsvOptions };
