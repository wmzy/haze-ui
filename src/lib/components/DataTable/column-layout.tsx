import type { ReactNode } from 'react';
import type { Header, ReactTable, RowData } from '@tanstack/react-table';

import type { FixedCellSpec } from './data-table-shared';
import type { DataTableColumnMeta } from './features';

import { dataTableFeatures } from './features';
import {
  checkCell,
  checkCellCol,
  SELECTION_COL_WIDTH,
  SELECTION_WIDTH_PART,
  sumLengths,
} from './data-table-shared';

function columnWidthCss(def: {
  meta?: DataTableColumnMeta;
  size?: number;
}): string | undefined {
  const width = def.meta?.width ?? def.size;
  return typeof width === 'number' ? `${width}px` : width;
}

type ColumnLayout<TData extends RowData> = {
  colgroup: ReactNode;
  checkCellStyle: string;
  selectionFixedSpec: FixedCellSpec | undefined;
  fixedById: Map<string, FixedCellSpec>;
  nudgeColumnSize: (
    header: Header<typeof dataTableFeatures, TData>,
    delta: number
  ) => void;
};

export function resolveColumnLayout<TData extends RowData>({
  table,
  leafHeaders,
  selectable,
  resizable,
  virtual,
}: {
  table: ReactTable<typeof dataTableFeatures, TData>;
  leafHeaders: Header<typeof dataTableFeatures, TData>[];
  selectable: boolean;
  resizable: boolean;
  virtual: boolean;
}): ColumnLayout<TData> {
  const columnSizing = table.state.columnSizing;

  const leafWidths = leafHeaders.map((header) => {
    const resized = columnSizing[header.column.id];
    if (resized !== undefined) return `${resized}px`;
    return columnWidthCss(header.column.columnDef);
  });
  const hasColumnWidths = leafWidths.some((width) => width !== undefined);

  const nudgeColumnSize = (
    header: Header<typeof dataTableFeatures, TData>,
    delta: number
  ) => {
    const def = header.column.columnDef;
    const min = def.minSize ?? 20;
    const max = def.maxSize ?? Number.MAX_SAFE_INTEGER;
    const current = columnSizing[header.column.id] ?? header.column.getSize();
    const next = Math.min(Math.max(Math.round(current + delta), min), max);
    table.setColumnSizing((old) => ({ ...old, [header.column.id]: next }));
  };

  const leafFixed = leafHeaders.map(
    (header) => header.column.columnDef.meta?.fixed
  );
  const selectionFixedSpec: FixedCellSpec | undefined =
    !virtual && selectable && leafFixed.some((side) => side === 'left')
      ? { side: 'left', offset: '0px', edge: leafFixed[0] !== 'left' }
      : undefined;
  const fixedById = new Map<string, FixedCellSpec>();
  if (!virtual) {
    const leftParts: string[] = selectionFixedSpec
      ? [SELECTION_WIDTH_PART]
      : [];
    leafHeaders.forEach((header, index) => {
      if (leafFixed[index] !== 'left') return;
      fixedById.set(header.column.id, {
        side: 'left',
        offset: sumLengths(leftParts),
        edge: leafFixed[index + 1] !== 'left',
      });
      const width = leafWidths[index];
      if (width) leftParts.push(width);
    });
    const rightParts: string[] = [];
    for (let index = leafHeaders.length - 1; index >= 0; index -= 1) {
      const header = leafHeaders[index];
      if (!header || leafFixed[index] !== 'right') continue;
      fixedById.set(header.column.id, {
        side: 'right',
        offset: sumLengths(rightParts),
        edge: leafFixed[index - 1] !== 'right',
      });
      const width = leafWidths[index];
      if (width) rightParts.push(width);
    }
  }

  const colgroup =
    virtual || hasColumnWidths || resizable ? (
      <colgroup data-slot="colgroup">
        {selectable && (
          <col data-slot="col" style={{ width: SELECTION_COL_WIDTH }} />
        )}
        {leafHeaders.map((header, index) => (
          <col
            key={header.id}
            data-slot="col"
            style={
              leafWidths[index] ? { width: leafWidths[index] } : undefined
            }
          />
        ))}
      </colgroup>
    ) : undefined;

  const checkCellStyle =
    virtual || hasColumnWidths || resizable ? checkCellCol : checkCell;

  return {
    colgroup,
    checkCellStyle,
    selectionFixedSpec,
    fixedById,
    nudgeColumnSize,
  };
}
