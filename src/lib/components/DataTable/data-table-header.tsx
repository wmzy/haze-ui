import type {
  KeyboardEvent,
  PointerEventHandler,
  Ref,
  RefObject,
  ReactNode,
} from 'react';
import type {
  Header,
  HeaderGroup,
  RowData,
  ReactTable,
} from '@tanstack/react-table';
import type { FixedCellSpec } from './data-table-shared';
import type { DataTableFiltersState } from './filters';

import { css } from '@linaria/core';

import { getDirection, inlineAxisKeys } from '../../utils/direction';
import { focusRingVisible } from '../../utils/focus-ring';
import { sortableHandle, useSortableHandle } from '../../utils/sortable-handle';

import { CheckboxCore } from '../Checkbox';
import { TableCell, TableHead } from '../Table';

import ColumnFilterTrigger from './column-filter';
import {
  columnLabel,
  fixedCell,
  fixedHeadCell,
  fixedOffsetStyle,
  stickyHead,
} from './data-table-shared';
import { dataTableFeatures } from './features';

export type ColumnReorderKit = typeof import('./column-reorder');

type DataTableHeaderView<TData extends RowData> = {
  table: ReactTable<typeof dataTableFeatures, TData>;
  headerGroups: HeaderGroup<typeof dataTableFeatures, TData>[];
  selectable: boolean;
  sticky: boolean;
  checkCellStyle: string;
  selectionFixedSpec: FixedCellSpec | undefined;
  fixedById: Map<string, FixedCellSpec>;
  selectAllRef: Ref<HTMLSpanElement>;
  selectAllLabel: string;
  resizable: boolean;
  nudgeColumnSize: (
    header: Header<typeof dataTableFeatures, TData>,
    delta: number
  ) => void;
  filters: DataTableFiltersState;
  setColumnFilter: (columnId: string, values: unknown[]) => void;
  reorderActive: boolean;
  reorderKit: ColumnReorderKit | null;
  leafIds: string[];
  moveColumn: (from: number, to: number) => void;
  reorderFocusRef: RefObject<string | null>;
};

// eslint-disable-next-line react-refresh/only-export-components -- renderDataTableHeader 是非组件导出、ReorderGrip 是文件内组件；本文件只被 DataTable.tsx 单点消费，无独立 fast-refresh 边界（Card/TagGroup/Schedule 同款 suppression）。
function ReorderGrip({
  columnId,
  label,
  onMove,
}: {
  columnId: string;
  label: string;
  onMove: (forward: boolean) => void;
}) {
  const handle = useSortableHandle();
  return (
    <button
      type='button'
      data-slot='reorder-grip'
      data-reorder-handle={columnId}
      onPointerDown={
        handle?.listeners?.onPointerDown as
          | PointerEventHandler<HTMLButtonElement>
          | undefined
      }
      onKeyDown={(event: KeyboardEvent<HTMLButtonElement>) => {
        if (event.defaultPrevented) return;
        if (!event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        const { next: nextKey } = inlineAxisKeys(
          'horizontal',
          getDirection(event.currentTarget)
        );
        onMove(event.key === nextKey);
      }}
      aria-label={`Reorder ${label}`}
      aria-keyshortcuts='Alt+ArrowLeft Alt+ArrowRight'
      x-class={[sortableHandle, reorderGripClass, focusRingVisible]}
    >
      <span aria-hidden='true'>⠿</span>
    </button>
  );
}

const resizableHead = css`
  position: relative;
`;

const sortButton = css`
  display: inline-flex;
  align-items: center;
  gap: var(--haze-space-1);
  padding: 0;
  border: none;
  background: none;
  font: inherit;
  font-weight: inherit;
  color: inherit;
  cursor: pointer;

  &:hover {
    color: var(--haze-color-primary);
  }

  &:focus-visible {
    border-radius: var(--haze-radius-sm);
  }
`;

const sortIcon = css`
  color: var(--haze-color-text-muted);
  font-size: var(--haze-text-xs);
`;

const resizeHandle = css`
  position: absolute;
  top: 0;
  bottom: 0;
  inset-inline-end: -3px;
  width: 6px;
  z-index: var(--haze-z-local-1);
  cursor: col-resize;
  touch-action: none;
  border-radius: var(--haze-radius-sm);

  &::after {
    content: '';
    position: absolute;
    top: 25%;
    bottom: 25%;
    inset-inline-end: 2.5px;
    width: 1px;
    background: var(--haze-color-border);
  }

  &:hover::after,
  &:focus-visible::after {
    top: 0;
    bottom: 0;
    background: var(--haze-color-primary);
  }

`;

const reorderGripClass = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--haze-space-6);
  height: var(--haze-space-6);
  margin-inline-end: var(--haze-space-1);
  padding: 0;
  border: none;
  background: none;
  font: inherit;
  font-size: var(--haze-text-xs);
  line-height: 1;
  color: var(--haze-color-text-muted);
  vertical-align: middle;
  border-radius: var(--haze-radius-sm);

  &:hover {
    color: var(--haze-color-primary);
    background: var(--haze-color-bg-subtle);
  }

`;

const reorderItemClass = css`
  display: inline-flex;
  vertical-align: middle;
`;

export function renderDataTableHeader<TData extends RowData>(
  view: DataTableHeaderView<TData>
): ReactNode {
  const {
    table,
    headerGroups,
    selectable,
    sticky,
    checkCellStyle,
    selectionFixedSpec,
    fixedById,
    selectAllRef,
    selectAllLabel,
    resizable,
    nudgeColumnSize,
    filters,
    setColumnFilter,
    reorderActive,
    reorderKit,
    leafIds,
    moveColumn,
    reorderFocusRef,
  } = view;

  return (
    <TableHead className={sticky ? stickyHead : undefined}>
      {headerGroups.map((headerGroup, groupIndex) => (
        <tr key={headerGroup.id} data-slot="row">
          {selectable && groupIndex === 0 && (
            <TableCell
              as='th'
              data-slot="select-cell"
              x-class={[
                checkCellStyle,
                selectionFixedSpec && fixedCell,
                selectionFixedSpec && fixedHeadCell,
              ]}
              rowSpan={
                headerGroups.length > 1 ? headerGroups.length : undefined
              }
              style={fixedOffsetStyle(selectionFixedSpec)}
            >
              <span ref={selectAllRef}>
                <CheckboxCore
                  checked={table.getIsAllRowsSelected()}
                  onChange={(checked) => table.toggleAllRowsSelected(checked)}
                  aria-label={selectAllLabel}
                />
              </span>
            </TableCell>
          )}
          {headerGroup.headers.map((header) => {
            if (header.rowSpan === 0) return null;
            if (header.isPlaceholder) {
              return (
                <TableCell
                  as='th'
                  key={header.placeholderId ?? header.id}
                  data-slot="cell"
                >
                  {null}
                </TableCell>
              );
            }
            const sorted = header.column.getIsSorted();
            const fixedSpec =
              header.subHeaders.length === 0
                ? fixedById.get(header.column.id)
                : undefined;
            const canResize =
              resizable &&
              header.subHeaders.length === 0 &&
              header.column.getCanResize();
            const reorderGrip =
              reorderActive && header.subHeaders.length === 0 ? (
                <ReorderGrip
                  columnId={header.column.id}
                  label={columnLabel(header.column)}
                  onMove={(forward) => {
                    const from = leafIds.indexOf(header.column.id);
                    const to = forward ? from + 1 : from - 1;
                    if (from < 0) return;
                    reorderFocusRef.current = header.column.id;
                    moveColumn(from, to);
                  }}
                />
              ) : null;
            const reorderGripSlot =
              reorderGrip !== null && reorderKit !== null ? (
                <reorderKit.ColumnReorderItem
                  id={header.column.id}
                  className={reorderItemClass}
                >
                  {reorderGrip}
                </reorderKit.ColumnReorderItem>
              ) : (
                reorderGrip
              );
            const filterOptions =
              header.subHeaders.length === 0
                ? header.column.columnDef.meta?.filters
                : undefined;
            return (
              <TableCell
                as='th'
                key={header.id}
                data-slot="cell"
                colSpan={header.colSpan > 1 ? header.colSpan : undefined}
                rowSpan={header.rowSpan > 1 ? header.rowSpan : undefined}
                x-class={[
                  fixedSpec && fixedCell,
                  fixedSpec && fixedHeadCell,
                  canResize && resizableHead,
                ]}
                style={fixedOffsetStyle(fixedSpec)}
                aria-sort={
                  sorted === 'asc'
                    ? 'ascending'
                    : sorted === 'desc'
                      ? 'descending'
                      : undefined
                }
              >
                {reorderGripSlot}
                {header.column.getCanSort() ? (
                  <button
                    type='button'
                    data-slot="sort-button"
                    x-class={[sortButton, focusRingVisible]}
                    onClick={header.column.getToggleSortingHandler()}
                  >
                    <table.FlexRender header={header} />
                    <span data-slot="icon" x-class={[sortIcon]} aria-hidden='true'>
                      {sorted === 'asc' ? '↑' : sorted === 'desc' ? '↓' : '↕'}
                    </span>
                  </button>
                ) : (
                  <table.FlexRender header={header} />
                )}
                {filterOptions !== undefined && filterOptions.length > 0 && (
                  <ColumnFilterTrigger
                    label={columnLabel(header.column)}
                    options={filterOptions}
                    selected={filters[header.column.id] ?? []}
                    onChange={(values) =>
                      setColumnFilter(header.column.id, values)
                    }
                  />
                )}
                {canResize && (
                  <div
                    role='separator'
                    data-slot="resize-handle"
                    aria-orientation='vertical'
                    aria-label={`Resize ${columnLabel(header.column)}`}
                    tabIndex={0}
                    x-class={[resizeHandle, focusRingVisible]}
                    onMouseDown={(event) => {
                      event.preventDefault();
                      header.getResizeHandler()(event);
                    }}
                    onDoubleClick={() => header.column.resetSize()}
                    onKeyDown={(event) => {
                      if (
                        event.key !== 'ArrowLeft' &&
                        event.key !== 'ArrowRight'
                      ) {
                        return;
                      }
                      event.preventDefault();
                      const { next: nextKey } = inlineAxisKeys(
                        'horizontal',
                        getDirection(event.currentTarget)
                      );
                      const grow = event.key === nextKey;
                      nudgeColumnSize(header, grow ? 5 : -5);
                    }}
                  />
                )}
              </TableCell>
            );
          })}
        </tr>
      ))}
    </TableHead>
  );
}
