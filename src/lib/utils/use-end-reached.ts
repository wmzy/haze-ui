import type { RefObject } from 'react';

import { useCallback, useEffect, useRef } from 'react';

import { getDirection } from './direction';

type UseEndReachedOptions = {
  ref: RefObject<HTMLElement | null>;
  onEndReached?: () => void;
  threshold: number;
  contentUnits: number;
  axis?: 'x' | 'y';
  fromStart?: boolean;
  extentFallback?: number;
  attach?: boolean;
};

export function useEndReached({
  ref,
  onEndReached,
  threshold,
  contentUnits,
  axis = 'y',
  fromStart = false,
  extentFallback,
  attach = true,
}: UseEndReachedOptions): () => void {
  const onEndReachedRef = useRef(onEndReached);
  useEffect(() => {
    onEndReachedRef.current = onEndReached;
  });

  const enabled = onEndReached !== undefined;
  const armedRef = useRef(true);
  const prevUnitsRef = useRef<number | null>(null);

  const check = useCallback(() => {
    const cb = onEndReachedRef.current;
    if (!cb) return;
    const el = ref.current;
    if (!el) return;
    const raw = axis === 'y' ? el.scrollTop : el.scrollLeft;
    const offset = axis === 'x' && getDirection(el) === 'rtl' ? -raw : raw;
    const total = axis === 'y' ? el.scrollHeight : el.scrollWidth;
    const extent =
      (axis === 'y' ? el.clientHeight : el.clientWidth) || extentFallback || 0;
    const remaining = fromStart ? offset : total - extent - offset;
    if (remaining <= threshold) {
      if (armedRef.current) {
        armedRef.current = false;
        cb();
      }
    } else {
      armedRef.current = true;
    }
  }, [ref, axis, fromStart, extentFallback, threshold]);

  const prevEnabledRef = useRef(false);
  useEffect(() => {
    const prev = prevUnitsRef.current;
    const wasEnabled = prevEnabledRef.current;
    prevUnitsRef.current = contentUnits;
    prevEnabledRef.current = enabled;
    if (!enabled) return;
    if (wasEnabled && prev !== null && contentUnits <= prev) return;
    if (fromStart && (prev === null || !wasEnabled)) return;
    armedRef.current = true;
    check();
  }, [contentUnits, check, enabled, fromStart]);

  useEffect(() => {
    if (!attach || !enabled) return;
    const el = ref.current;
    if (!el) return;
    const listener = () => check();
    el.addEventListener('scroll', listener, { passive: true });
    return () => el.removeEventListener('scroll', listener);
  }, [attach, enabled, check, ref]);

  return check;
}
