import type {
  Dispatch,
  KeyboardEvent,
  RefObject,
  SetStateAction,
} from 'react';

import { useCallback, useState } from 'react';

import { getDirection, inlineAxisKeys } from '../../utils/direction';
import { usePendingFocus } from '../../utils/use-pending-focus';

export type NavCell = { rowId: string; columnId: string };

export type CellNavigationModel = {
  isNavCellActive: (rowId: string, columnId: string) => boolean;
  handleNavKeyDown: (
    event: KeyboardEvent<HTMLElement>,
    cell: NavCell,
    canEditTarget: boolean
  ) => void;
  setActiveCell: Dispatch<SetStateAction<NavCell | null>>;
};

export function useCellNavigation({
  navRowIds,
  navColumnIds,
  rootRef,
  virtual,
  scrollToIndex,
  setEditingCell,
}: {
  navRowIds: string[];
  navColumnIds: string[];
  rootRef: RefObject<HTMLDivElement | null>;
  virtual: boolean;
  scrollToIndex: (index: number) => void;
  setEditingCell: Dispatch<SetStateAction<NavCell | null>>;
}): CellNavigationModel {
  const [activeCell, setActiveCell] = useState<NavCell | null>(null);

  const activeNavCell =
    activeCell !== null &&
    navRowIds.includes(activeCell.rowId) &&
    navColumnIds.includes(activeCell.columnId)
      ? activeCell
      : null;
  const firstNavRowId = navRowIds[0];
  const firstNavColumnId = navColumnIds[0];
  const isNavCellActive = (rowId: string, columnId: string) =>
    activeNavCell !== null
      ? activeNavCell.rowId === rowId && activeNavCell.columnId === columnId
      : rowId === firstNavRowId && columnId === firstNavColumnId;

  const findNavCell = useCallback(
    (cell: NavCell) => {
      const candidates = rootRef.current?.querySelectorAll<HTMLElement>(
        '[data-nav-row]'
      );
      if (!candidates) return undefined;
      for (const candidate of candidates) {
        if (
          candidate.dataset.navRow === cell.rowId &&
          candidate.dataset.navCol === cell.columnId
        ) {
          return candidate;
        }
      }
      return undefined;
    },
    [rootRef]
  );

  const pendingFocus = usePendingFocus((cell: NavCell) => {
    const target = findNavCell(cell);
    if (!target) return false;
    target.focus();
    return true;
  });

  const focusNavCell = (cell: NavCell) => {
    if (pendingFocus.attemptNow(cell)) return;
    if (!virtual) return;
    const index = navRowIds.indexOf(cell.rowId);
    if (index >= 0) {
      scrollToIndex(index);
      pendingFocus.request(cell);
    }
  };

  const handleNavKeyDown = (
    event: KeyboardEvent<HTMLElement>,
    cell: NavCell,
    canEditTarget: boolean
  ) => {
    if (event.defaultPrevented) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === 'F2') {
      if (!canEditTarget) return;
      event.preventDefault();
      setActiveCell(cell);
      setEditingCell(cell);
      return;
    }
    const rowIndex = navRowIds.indexOf(cell.rowId);
    const columnIndex = navColumnIds.indexOf(cell.columnId);
    if (rowIndex < 0 || columnIndex < 0) return;
    const lastRowIndex = navRowIds.length - 1;
    const lastColumnIndex = navColumnIds.length - 1;
    const at = (r: number, c: number): NavCell | undefined => {
      const rowId = navRowIds[r];
      const columnId = navColumnIds[c];
      return rowId !== undefined && columnId !== undefined
        ? { rowId, columnId }
        : undefined;
    };
    const horizontal = (dir: 1 | -1): NavCell | undefined => {
      let c = columnIndex + dir;
      let r = rowIndex;
      if (c > lastColumnIndex) {
        if (r >= lastRowIndex) return undefined;
        c = 0;
        r += 1;
      } else if (c < 0) {
        if (r <= 0) return undefined;
        c = lastColumnIndex;
        r -= 1;
      }
      return at(r, c);
    };
    let next: NavCell | undefined;
    switch (event.key) {
      case 'ArrowUp':
        next = rowIndex > 0 ? at(rowIndex - 1, columnIndex) : undefined;
        break;
      case 'ArrowDown':
        next = rowIndex < lastRowIndex ? at(rowIndex + 1, columnIndex) : undefined;
        break;
      case 'ArrowLeft':
      case 'ArrowRight': {
        const { next: nextKey } = inlineAxisKeys(
          'horizontal',
          getDirection(event.currentTarget)
        );
        next = horizontal(event.key === nextKey ? 1 : -1);
        break;
      }
      case 'Home':
        next = at(rowIndex, 0);
        break;
      case 'End':
        next = at(rowIndex, lastColumnIndex);
        break;
      case 'PageUp':
        next = rowIndex > 0 ? at(0, columnIndex) : undefined;
        break;
      case 'PageDown':
        next =
          rowIndex < lastRowIndex ? at(lastRowIndex, columnIndex) : undefined;
        break;
      default:
        return;
    }
    if (
      next === undefined ||
      (next.rowId === cell.rowId && next.columnId === cell.columnId)
    ) {
      return;
    }
    event.preventDefault();
    setActiveCell(next);
    focusNavCell(next);
  };

  return { isNavCellActive, handleNavKeyDown, setActiveCell };
}
