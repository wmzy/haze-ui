import type { Row, RowData } from '@tanstack/react-table';

import type { dataTableFeatures } from './features';

type DataTableRow<TData extends RowData> = Row<
  typeof dataTableFeatures,
  TData
>;

function numericValues<TData extends RowData>(
  rows: DataTableRow<TData>[],
  columnId: string
): number[] {
  return rows
    .map((row) => row.getValue<number | undefined>(columnId))
    .filter((value): value is number => typeof value === 'number');
}

export function dataTableSum<TData extends RowData>(
  rows: DataTableRow<TData>[],
  columnId: string
): number {
  return numericValues(rows, columnId).reduce((total, value) => {
    return total + value;
  }, 0);
}

export function dataTableAvg<TData extends RowData>(
  rows: DataTableRow<TData>[],
  columnId: string
): number | undefined {
  const values = numericValues(rows, columnId);
  if (values.length === 0) return undefined;
  return dataTableSum(rows, columnId) / values.length;
}

export function dataTableCount<TData extends RowData>(
  rows: DataTableRow<TData>[]
): number {
  return rows.length;
}
