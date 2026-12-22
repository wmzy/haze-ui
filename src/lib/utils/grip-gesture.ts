import { getDirection } from './direction';
import { releasePointerCaptureSafe } from './pointer-capture';

type GripOrientation = 'horizontal' | 'vertical';

export const PARK_DELTA = Number.MAX_SAFE_INTEGER;

export function axisKeyDelta(
  key: string,
  {
    orientation,
    rtl,
    step,
  }: { orientation: GripOrientation; rtl: boolean; step: number }
): number | null {
  const growKey = orientation === 'horizontal' ? 'ArrowRight' : 'ArrowDown';
  const shrinkKey = orientation === 'horizontal' ? 'ArrowLeft' : 'ArrowUp';
  if (
    key !== growKey &&
    key !== shrinkKey &&
    key !== 'Home' &&
    key !== 'End'
  ) {
    return null;
  }
  const swap = orientation === 'horizontal' && rtl;
  return key === growKey
    ? swap
      ? -step
      : step
    : key === shrinkKey
      ? swap
        ? step
        : -step
      : key === 'Home'
        ? -PARK_DELTA
        : PARK_DELTA;
}

export function gripMirrored(
  orientation: GripOrientation,
  el: Element | null
): boolean {
  return orientation === 'horizontal' && getDirection(el) === 'rtl';
}

type PointerDrag = { pointerId: number };

export function endPointerDrag(
  dragRef: { current: PointerDrag | null },
  event: { pointerId: number; currentTarget: Element }
): boolean {
  const drag = dragRef.current;
  if (drag?.pointerId !== event.pointerId) return false;
  dragRef.current = null;
  releasePointerCaptureSafe(event.currentTarget, event.pointerId);
  return true;
}
