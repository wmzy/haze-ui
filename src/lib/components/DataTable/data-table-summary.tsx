import type { ReactNode } from 'react';
import type {
  Header,
  Row,
  RowData,
  ReactTable,
} from '@tanstack/react-table';
import type { DataTableSummary } from './DataTable';

import { TableCell } from '../Table';

import { dataTableFeatures } from './features';
import { stickyFoot, summaryFoot } from './data-table-styles';

type DataTableSummaryView<TData extends RowData> = {
  table: ReactTable<typeof dataTableFeatures, TData>;
  selectable: boolean;
  leafHeaders: Header<typeof dataTableFeatures, TData>[];
  summary:
    | ((
        rows: Row<typeof dataTableFeatures, TData>[]
      ) => DataTableSummary<TData>[])
    | undefined;
  loading: boolean;
  rowCount: number;
  stickyFooter: boolean;
  summaryClassName: string | undefined;
  rowClassName: string | undefined;
};

export function renderDataTableSummary<TData extends RowData>(
  view: DataTableSummaryView<TData>
): ReactNode {
  const {
    table,
    selectable,
    leafHeaders,
    summary,
    loading,
    rowCount,
    stickyFooter,
    summaryClassName,
    rowClassName,
  } = view;

  const summaryRowsArguments = table.getFilteredRowModel().flatRows;
  const summaryRows =
    summary !== undefined && !loading && rowCount > 0
      ? summary(summaryRowsArguments)
      : undefined;
  return summaryRows !== undefined && summaryRows.length > 0 ? (
    <tfoot
      data-slot="summary"
      x-class={[summaryFoot, stickyFooter && stickyFoot, summaryClassName]}
    >
      {summaryRows.map((summaryRow, rowIndex) => (
        <tr
          key={`summary-${rowIndex}`}
          data-slot="row"
          x-class={[rowClassName]}
          aria-label={summaryRow.label}
        >
          {selectable && <TableCell data-slot="select-cell">{null}</TableCell>}
          {leafHeaders.map((header, cellIndex) => {
            const cell = summaryRow.cells[cellIndex];
            return (
              <TableCell key={header.id} data-slot="cell">
                {typeof cell === 'function'
                  ? cell(summaryRowsArguments)
                  : cell}
              </TableCell>
            );
          })}
        </tr>
      ))}
    </tfoot>
  ) : undefined;
}
