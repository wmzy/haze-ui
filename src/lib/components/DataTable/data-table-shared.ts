import type { Column, RowData } from '@tanstack/react-table';

import type { DataTableColumnDef } from './DataTable';

import { css } from '@linaria/core';

import { dataTableFeatures } from './features';


export type FixedCellSpec = {
  side: 'left' | 'right';
  offset: string;
  edge: boolean;
};

export function sumLengths(parts: string[]): string {
  if (parts.length === 0) return '0px';
  const [first] = parts;
  if (parts.length === 1 && first !== undefined && !first.includes('(')) {
    return first;
  }
  return `calc(${parts.join(' + ')})`;
}

export function fixedOffsetStyle(spec: FixedCellSpec | undefined) {
  return spec
    ? {
        left: spec.side === 'left' ? spec.offset : undefined,
        right: spec.side === 'right' ? spec.offset : undefined,
      }
    : undefined;
}

export const SELECTION_COL_WIDTH =
  'calc(var(--haze-space-3) * 2 + var(--haze-space-5))';
export const SELECTION_WIDTH_PART =
  '(var(--haze-space-3) * 2 + var(--haze-space-5))';

export const SELECTION_NAV_ID = '__selection__';

export function columnLabel<TData extends RowData>(
  column: Column<typeof dataTableFeatures, TData>
): string {
  const header = column.columnDef.header;
  return typeof header === 'string' ? header : column.id;
}

export function columnIdOf<TData extends RowData>(
  def: DataTableColumnDef<TData>
): string {
  if (def.id !== undefined) return def.id;
  if ('accessorKey' in def) return def.accessorKey as string;
  return '';
}

export function leafColumnDefs<TData extends RowData>(
  columns: DataTableColumnDef<TData>[]
): DataTableColumnDef<TData>[] {
  return columns.flatMap((column) => {
    if ('columns' in column && column.columns) {
      return leafColumnDefs(column.columns as DataTableColumnDef<TData>[]);
    }
    return [column];
  });
}

export function cellValue<TData extends RowData>(
  def: DataTableColumnDef<TData>,
  row: TData
): unknown {
  if ('accessorFn' in def) return def.accessorFn(row, 0);
  if ('accessorKey' in def) {
    return (row as Record<string, unknown>)[def.accessorKey as string];
  }
  return undefined;
}

const stickyHead = css`
  & th {
    position: sticky;
    top: 0;
    z-index: var(--haze-z-local-2);
    background: var(--haze-color-bg);
    box-shadow: var(--haze-shadow-sm);
  }
`;

const checkCell = css`
  width: 1%;
  white-space: nowrap;
`;

const checkCellCol = css`
  white-space: nowrap;
`;

const fixedCell = css`
  position: sticky;
  z-index: var(--haze-z-local-1);
  background: var(--haze-color-bg);

  tr:hover & {
    background: var(--haze-color-bg-subtle);
  }
`;

const fixedCellSelected = css`
  tr &,
  tr:hover & {
    background: var(--haze-color-primary-subtle);
  }
`;

const fixedHeadCell = css`
  thead & {
    z-index: var(--haze-z-local-3);
  }
`;

const fixedLeftEdge = css`
  clip-path: inset(0 -8px 0 0);
  box-shadow: 6px 0 8px -6px var(--haze-color-border);
`;

const fixedRightEdge = css`
  clip-path: inset(0 0 0 -8px);
  box-shadow: -6px 0 8px -6px var(--haze-color-border);
`;

export {
  checkCell,
  checkCellCol,
  fixedCell,
  fixedCellSelected,
  fixedHeadCell,
  fixedLeftEdge,
  fixedRightEdge,
  stickyHead,
};
