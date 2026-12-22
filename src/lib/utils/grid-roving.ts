import type {
  KeyboardEvent as ReactKeyboardEvent,
  RefObject,
} from 'react';

import { getDirection } from './direction';
import { nextEnabledIndex } from './skip-walker';

export function dayButtons(grid: HTMLElement | null): HTMLButtonElement[] {
  return Array.from(
    grid?.querySelectorAll<HTMLButtonElement>('button') ?? []
  );
}

type GridHomeEnd = 'row' | 'group';

export type GridRovingOptions = {
  columns: number;
  count: number;
  isDisabled: (index: number) => boolean;
  homeEnd?: GridHomeEnd;
};

type GridRovingAction =
  | { type: 'move'; target: number }
  | { type: 'page'; delta: number }
  | { type: 'blocked' };

export function nextGridRovingAction(
  key: string,
  current: number,
  rtl: boolean,
  { columns, count, isDisabled, homeEnd = 'row' }: GridRovingOptions
): GridRovingAction | null {
  const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
  const backward = forward === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft';
  const walk = (from: number, delta: number): number | null =>
    nextEnabledIndex(count, isDisabled, from, delta);
  const landed = (target: number | null): GridRovingAction =>
    target === null ? { type: 'blocked' } : { type: 'move', target };
  const origin = current < 0 ? 0 : current;

  switch (key) {
    case forward:
      return landed(walk(origin, 1));
    case backward:
      return landed(walk(origin, -1));
    case 'ArrowDown':
      return landed(walk(origin, columns));
    case 'ArrowUp':
      return landed(walk(origin, -columns));
    case 'Home': {
      const rowStart = current < 0 ? 0 : current - (current % columns);
      return landed(walk(homeEnd === 'group' ? -1 : rowStart - 1, 1));
    }
    case 'End': {
      const rowEnd =
        homeEnd === 'group'
          ? count - 1
          : current < 0
            ? columns - 1
            : Math.min(
                current - (current % columns) + columns - 1,
                count - 1
              );
      return landed(walk(rowEnd + 1, -1));
    }
    case 'PageUp':
      return { type: 'page', delta: -1 };
    case 'PageDown':
      return { type: 'page', delta: 1 };
    default:
      return null;
  }
}

export function useGridRoving(
  gridRef: RefObject<HTMLElement | null>,
  columns: number,
  onPageKey: (
    delta: number,
    current: number,
    buttons: HTMLButtonElement[]
  ) => void
) {
  return (event: ReactKeyboardEvent<HTMLElement>) => {
    const grid = gridRef.current;
    if (!grid) return;
    const buttons = dayButtons(grid);
    if (buttons.length === 0) return;
    const current = buttons.indexOf(
      (event.target as HTMLElement).closest('button')!
    );
    const action = nextGridRovingAction(
      event.key,
      current,
      getDirection(grid) === 'rtl',
      {
        columns,
        count: buttons.length,
        isDisabled: (index) => buttons[index]!.disabled,
      }
    );
    if (action === null || action.type === 'blocked') return;
    event.preventDefault();
    if (action.type === 'move') {
      buttons[action.target]!.focus();
      return;
    }
    onPageKey(action.delta, current, buttons);
  };
}
