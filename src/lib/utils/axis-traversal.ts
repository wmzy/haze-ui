import type { Direction } from './direction';

import { inlineAxisKeys } from './direction';

export type AxisOrientation = 'horizontal' | 'vertical';

export type AxisMove = { step: 1 | -1 } | { edge: 'first' | 'last' };

export function axisMove(
  key: string,
  orientation: AxisOrientation,
  dir: Direction | 'auto'
): AxisMove | null {
  if (key === 'Home') return { edge: 'first' };
  if (key === 'End') return { edge: 'last' };
  const { next, prev } = inlineAxisKeys(orientation, dir);
  if (key === next) return { step: 1 };
  if (key === prev) return { step: -1 };
  return null;
}

export function findWrapIndex(
  length: number,
  start: number,
  matches: (index: number) => boolean,
  step: 1 | -1 = 1
): number {
  if (length <= 0) return -1;
  const from = ((start % length) + length) % length;
  for (let i = 0; i < length; i += 1) {
    const index = (from + step * i + length) % length;
    if (matches(index)) return index;
  }
  return -1;
}

type AxisTargetOptions = {
  current: number;
  length: number;
  isFocusable?: (index: number) => boolean;
  entry?: number;
};

const anyIndexFocusable = (): boolean => true;

export function axisMoveTarget(
  move: AxisMove,
  { current, length, isFocusable = anyIndexFocusable, entry }: AxisTargetOptions
): number {
  if (length <= 0) return -1;
  if ('edge' in move) {
    const first = move.edge === 'first';
    return findWrapIndex(length, first ? 0 : length - 1, isFocusable, first ? 1 : -1);
  }
  const { step } = move;
  const outside = step === 1 ? -1 : length;
  const from = current >= 0 ? current : entry ?? outside;
  return findWrapIndex(length, from + step, isFocusable, step);
}
