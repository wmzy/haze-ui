import type { ReactNode } from 'react';
import type { RowData, ReactTable } from '@tanstack/react-table';

import { CheckboxCore } from '../Checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '../DropdownMenu';

import { columnLabel } from './data-table-shared';
import { columnsTrigger, footerMenu, toggleRow } from './data-table-styles';
import { dataTableFeatures } from './features';

export function renderColumnSettings<TData extends RowData>({
  table,
  columnToggle,
  inFooter,
  label,
}: {
  table: ReactTable<typeof dataTableFeatures, TData>;
  columnToggle: boolean;
  inFooter: boolean;
  label: string;
}): ReactNode {
  if (!columnToggle) return undefined;
  return (
    <DropdownMenu className={inFooter ? footerMenu : undefined}>
      <DropdownMenuTrigger x-class={[columnsTrigger]}>
        {label}
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end'>
        {table
          .getAllLeafColumns()
          .filter((column) => column.getCanHide())
          .map((column) => (
            <label key={column.id} data-slot="column-toggle-item" x-class={[toggleRow]}>
              <CheckboxCore
                role='menuitemcheckbox'
                aria-checked={column.getIsVisible()}
                checked={column.getIsVisible()}
                onChange={() => column.toggleVisibility()}
                aria-label={`Show ${columnLabel(column)}`}
              />
              <span data-slot="label">{columnLabel(column)}</span>
            </label>
          ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
