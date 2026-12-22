import type { ReactNode, RefObject } from 'react';
import type { Row, RowData } from '@tanstack/react-table';
import type { VirtualListHandle } from '../VirtualList';
import type { DataTableSummary } from './DataTable';
import type { DataTableRowsView } from './data-table-rows';

import { TableBody } from '../Table';
import { baseStyle as tableBase } from '../Table/table-styles';
import { VirtualList } from '../VirtualList';

import {
  renderDataTableRow,
  renderEmptyRow,
  renderFilterBody,
  renderSkeletonRow,
} from './data-table-rows';
import {
  endSentinelClass,
  fixedLayout,
  scrollArea,
  stickyScrollArea,
  virtualArea,
  virtualRowTable,
} from './data-table-styles';
import { renderDataTableSummary } from './data-table-summary';
import { dataTableFeatures } from './features';

type DataTableRow<TData extends RowData> = Row<
  typeof dataTableFeatures,
  TData
>;

type DataTableBodyView<TData extends RowData> = {
  nativeTable: (content: ReactNode) => ReactNode;
  virtual: boolean;
  virtualAreaRef: RefObject<HTMLDivElement | null>;
  viewportHeight: number;
  rowHeight: number;
  overscan: number | undefined;
  expandable: boolean;
  virtualListRef: RefObject<VirtualListHandle | null>;
  onEndReached: (() => void) | undefined;
  endReachedThreshold: number | undefined;
  stickyHeader: boolean;
  endSentinelRef: RefObject<HTMLDivElement | null>;
  loading: boolean;
  pageSize: number | undefined;
  rows: DataTableRow<TData>[];
  colgroup: ReactNode;
  header: ReactNode;
  densityClass: string | undefined;
  rowsView: DataTableRowsView<TData>;
  filterable: boolean;
  summary:
    | ((
        rows: Row<typeof dataTableFeatures, TData>[]
      ) => DataTableSummary<TData>[])
    | undefined;
  stickyFooter: boolean;
  summaryClassName: string | undefined;
  rowClassName: string | undefined;
};

export function renderDataTableBody<TData extends RowData>(
  view: DataTableBodyView<TData>
): ReactNode {
  const {
    nativeTable,
    virtual,
    virtualAreaRef,
    viewportHeight,
    rowHeight,
    overscan,
    expandable,
    virtualListRef,
    onEndReached,
    endReachedThreshold,
    stickyHeader,
    endSentinelRef,
    loading,
    pageSize,
    rows,
    colgroup,
    header,
    densityClass,
    rowsView,
    filterable,
    summary,
    stickyFooter,
    summaryClassName,
    rowClassName,
  } = view;

  const renderRow = (row: DataTableRow<TData>) =>
    renderDataTableRow(row, rowsView);

  const skeletonRows = Array.from(
    { length: pageSize ?? 5 },
    (_, rowIndex) => renderSkeletonRow(rowsView, rowIndex)
  );

  const emptyRow = renderEmptyRow(rowsView);

  const filterBody = filterable ? renderFilterBody(rowsView) : undefined;

  const { table, selectable, leafHeaders } = rowsView;
  const summaryTfoot = renderDataTableSummary({
    table,
    selectable,
    leafHeaders,
    summary,
    loading,
    rowCount: rows.length,
    stickyFooter,
    summaryClassName,
    rowClassName,
  });

  return virtual ? (
    <div ref={virtualAreaRef} data-slot="scroll-area" x-class={[virtualArea]}>
      {nativeTable(
        <>
          {colgroup}
          {header}
          {filterBody}
        </>
      )}
      {loading ? (
        <table data-slot="table" x-class={[tableBase, densityClass, fixedLayout]}>
          {colgroup}
          <TableBody>{skeletonRows}</TableBody>
        </table>
      ) : rows.length > 0 ? (
        <VirtualList
          ref={virtualListRef}
          items={rows}
          height={viewportHeight}
          itemHeight={rowHeight}
          onEndReached={onEndReached}
          endReachedThreshold={endReachedThreshold}
          estimatedItemHeight={expandable ? rowHeight : undefined}
          overscan={overscan}
          renderItem={(row) => (
            <table data-slot="table" x-class={[tableBase, densityClass, fixedLayout, virtualRowTable]}>
              {colgroup}
              <TableBody>{renderRow(row)}</TableBody>
            </table>
          )}
        />
      ) : (
        <table data-slot="table" x-class={[tableBase, densityClass, fixedLayout]}>
          {colgroup}
          <TableBody>{emptyRow}</TableBody>
        </table>
      )}
      {summaryTfoot !== undefined && (
        <table data-slot="table" x-class={[tableBase, densityClass, fixedLayout]}>
          {colgroup}
          {summaryTfoot}
        </table>
      )}
    </div>
  ) : (
    <div data-slot="scroll-area" x-class={[stickyHeader ? stickyScrollArea : scrollArea]}>
      {nativeTable(
        <>
          {colgroup}
          {header}
          {filterBody}
          <TableBody>
            {loading ? (
              skeletonRows
            ) : (
              <>
                {rows.map(renderRow)}
                {rows.length === 0 && emptyRow}
              </>
            )}
          </TableBody>
          {summaryTfoot}
        </>
      )}
      {onEndReached !== undefined && !loading && rows.length > 0 && (
        <div
          ref={endSentinelRef}
          data-slot="end-sentinel"
          aria-hidden="true"
          x-class={[endSentinelClass]}
        />
      )}
    </div>
  );
}
