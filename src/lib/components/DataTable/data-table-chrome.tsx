import type { ReactNode } from 'react';
import type { ControlOrValue } from 'react-use-control';
import type { RowData, ReactTable } from '@tanstack/react-table';

import type { DataTableClassNames } from './DataTable';

import { Pagination } from '../Pagination';
import { VisuallyHidden } from '../VisuallyHidden';

import { renderColumnSettings } from './column-settings';
import { footer, toolbar } from './data-table-styles';
import { dataTableFeatures } from './features';

const KEYBOARD_HINT =
  'Use the arrow keys to move between cells. Home and End go to the start or end of the row; PageUp and PageDown go to the first or last row.';
const KEYBOARD_HINT_EDIT =
  ' Press Enter or F2 to edit the focused cell; Escape cancels and returns to navigation.';
const KEYBOARD_HINT_REORDER =
  ' Focus a column reorder grip and press Alt with the left or right arrow key to move its column.';

type PaginationView = {
  page: ControlOrValue<number>;
  pageSize: number;
  manual: boolean;
  pageCount: number | undefined;
  dataLength: number;
};

type DataTableChromeView<TData extends RowData> = {
  hintId: string;
  reorderActive: boolean;
  editable: boolean;
  classNames: DataTableClassNames | undefined;
  toolbar: ReactNode;
  table: ReactTable<typeof dataTableFeatures, TData>;
  columnToggle: boolean;
  columnsLabel: string;
  pagination: PaginationView | undefined;
};

function renderKeyboardHint({
  id,
  reorderActive,
  editable,
}: {
  id: string;
  reorderActive: boolean;
  editable: boolean;
}): ReactNode {
  return (
    <VisuallyHidden id={id}>
      {KEYBOARD_HINT +
        (reorderActive ? KEYBOARD_HINT_REORDER : '') +
        (editable ? KEYBOARD_HINT_EDIT : '')}
    </VisuallyHidden>
  );
}

function renderToolbar({
  className,
  slot,
  menu,
}: {
  className: string | undefined;
  slot: ReactNode;
  menu: ReactNode;
}): ReactNode {
  if (slot == null && menu === undefined) return null;
  return (
    <div data-slot="toolbar" x-class={[toolbar, className]}>
      {slot}
      {menu !== undefined ? menu : null}
    </div>
  );
}

function renderPagination({
  className,
  menu,
  page,
  pageSize,
  manual,
  pageCount,
  dataLength,
}: {
  className: string | undefined;
  menu: ReactNode;
} & PaginationView): ReactNode {
  return (
    <div data-slot="pagination" x-class={[footer, className]}>
      {menu}
      <Pagination
        page={page}
        total={
          manual && pageCount !== undefined
            ? Math.max(0, pageCount) * pageSize
            : dataLength
        }
        pageSize={pageSize}
        size='sm'
      />
    </div>
  );
}

export function renderDataTableChrome<TData extends RowData>(
  {
    hintId,
    reorderActive,
    editable,
    classNames,
    toolbar: toolbarSlot,
    table,
    columnToggle,
    columnsLabel,
    pagination,
  }: DataTableChromeView<TData>,
  children: ReactNode
): ReactNode {
  const columnMenu = renderColumnSettings({
    table,
    columnToggle,
    inFooter: pagination !== undefined,
    label: columnsLabel,
  });

  return (
    <>
      {renderKeyboardHint({ id: hintId, reorderActive, editable })}
      {renderToolbar({
        className: classNames?.toolbar,
        slot: toolbarSlot,
        menu: pagination === undefined ? columnMenu : undefined,
      })}
      {children}
      {pagination !== undefined &&
        renderPagination({
          className: classNames?.footer,
          menu: columnMenu,
          ...pagination,
        })}
    </>
  );
}
