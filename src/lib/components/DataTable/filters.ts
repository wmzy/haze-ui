import type { RowData } from '@tanstack/react-table';

import type { DataTableColumnDef } from './DataTable';

import { cellValue, columnIdOf, leafColumnDefs } from './data-table-shared';

type DataTableFiltersState = Record<string, unknown[]>;

function applyColumnFilters<TData extends RowData>(
  rows: TData[],
  columns: DataTableColumnDef<TData>[],
  filters: DataTableFiltersState | undefined
): TData[] {
  const active = Object.entries(filters ?? {}).filter(
    ([, values]) => Array.isArray(values) && values.length > 0
  );
  if (active.length === 0) return rows;

  const byId = new Map(
    leafColumnDefs(columns).map((def) => [columnIdOf(def), def])
  );
  const predicates = active
    .map(([id, values]) => {
      const def = byId.get(id);
      if (def?.meta?.filters === undefined) return null;
      return (row: TData) => {
        const rowValue = cellValue(def, row);
        return def.meta?.filterFn
          ? def.meta.filterFn(row, values, rowValue)
          : values.includes(rowValue);
      };
    })
    .filter((predicate): predicate is (row: TData) => boolean =>
      predicate !== null
    );
  if (predicates.length === 0) return rows;

  return rows.filter((row) => predicates.every((predicate) => predicate(row)));
}

export { applyColumnFilters };
export type { DataTableFiltersState };
