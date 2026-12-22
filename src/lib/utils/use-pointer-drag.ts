import type { PointerEvent as ReactPointerEvent } from 'react';

import { useRef } from 'react';

import { capturePointer, releasePointerCaptureSafe } from './pointer-capture';

export type PointerDragHandlers<T extends HTMLElement> = {
  onPointerDown: (event: ReactPointerEvent<T>) => void;
  onPointerMove: (event: ReactPointerEvent<T>) => void;
  onPointerUp: (event: ReactPointerEvent<T>) => void;
  onPointerCancel: (event: ReactPointerEvent<T>) => void;
};

export type PointerDragSlopOptions<T extends HTMLElement> = {
  slop: number;
  onGestureStart?: (event: ReactPointerEvent<T>) => void;
};

export function usePointerDrag<T extends HTMLElement, R>(
  extract: (event: ReactPointerEvent<T>) => R | null,
  apply: (value: R) => void,
  commit: (value: R) => void
): PointerDragHandlers<T>;
export function usePointerDrag<T extends HTMLElement>(
  extract: (event: ReactPointerEvent<T>) => number | null,
  apply: (value: number) => void,
  commit: (value: number) => void,
  options: PointerDragSlopOptions<T>
): PointerDragHandlers<T>;
export function usePointerDrag<T extends HTMLElement, R>(
  extract: (event: ReactPointerEvent<T>) => R | null,
  apply: (value: R) => void,
  commit: (value: R) => void,
  options?: PointerDragSlopOptions<T>
): PointerDragHandlers<T> {
  const pointerRef = useRef<number | null>(null);
  const pressValueRef = useRef<number | null>(null);
  const takenOverRef = useRef(false);
  const slop = options?.slop;
  const onGestureStart = options?.onGestureStart;

  return {
    onPointerDown: (event: ReactPointerEvent<T>) => {
      if (event.button !== 0) return;
      const value = extract(event);
      if (value === null) return;
      pointerRef.current = event.pointerId;
      if (slop === undefined) {
        event.preventDefault();
        capturePointer(event.currentTarget, event.pointerId);
        apply(value);
        return;
      }
      pressValueRef.current = Number(value);
      takenOverRef.current = false;
    },
    onPointerMove: (event: ReactPointerEvent<T>) => {
      if (pointerRef.current !== event.pointerId) return;
      const value = extract(event);
      if (value === null) return;
      if (slop !== undefined && !takenOverRef.current) {
        if (Math.abs(Number(value) - (pressValueRef.current ?? 0)) < slop)
          return;
        takenOverRef.current = true;
        capturePointer(event.currentTarget, event.pointerId);
        onGestureStart?.(event);
      }
      apply(value);
    },
    onPointerUp: (event: ReactPointerEvent<T>) => {
      if (pointerRef.current !== event.pointerId) return;
      pointerRef.current = null;
      releasePointerCaptureSafe(event.currentTarget, event.pointerId);
      if (slop !== undefined && !takenOverRef.current) return;
      const value = extract(event);
      if (value !== null) commit(value);
    },
    onPointerCancel: (event: ReactPointerEvent<T>) => {
      if (pointerRef.current !== event.pointerId) return;
      pointerRef.current = null;
      releasePointerCaptureSafe(event.currentTarget, event.pointerId);
    },
  };
}
