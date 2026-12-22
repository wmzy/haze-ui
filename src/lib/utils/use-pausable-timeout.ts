import { useCallback, useEffect, useRef } from 'react';


type PausableTimeoutOptions = {
  delay: number;
  onFire: () => void;
  enabled?: boolean;
  recurring?: boolean;
  minRemaining?: number;
  resetKey?: unknown;
};

type PausableTimeout = {
  pause: () => void;
  resume: () => void;
};

export function usePausableTimeout({
  delay,
  onFire,
  enabled = true,
  recurring = false,
  minRemaining = 0,
  resetKey,
}: PausableTimeoutOptions): PausableTimeout {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startedAtRef = useRef(0);
  const remainingRef = useRef(delay);
  const pausedRef = useRef(false);
  const onFireRef = useRef(onFire);
  const enabledRef = useRef(enabled);
  const recurringRef = useRef(recurring);
  const delayRef = useRef(delay);
  const minRemainingRef = useRef(minRemaining);

  useEffect(() => {
    onFireRef.current = onFire;
    enabledRef.current = enabled;
    recurringRef.current = recurring;
    delayRef.current = delay;
    minRemainingRef.current = minRemaining;
  }, [onFire, enabled, recurring, delay, minRemaining]);

  const stopAndBank = useCallback(() => {
    if (timerRef.current === null) return;
    clearTimeout(timerRef.current);
    timerRef.current = null;
    remainingRef.current = Math.max(
      minRemainingRef.current,
      remainingRef.current - (Date.now() - startedAtRef.current)
    );
  }, []);

  const resumeRef = useRef<() => void>(() => undefined);

  const arm = useCallback((): void => {
    startedAtRef.current = Date.now();
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      onFireRef.current();
      if (!recurringRef.current) return;
      remainingRef.current = delayRef.current;
      if (enabledRef.current && !pausedRef.current) resumeRef.current();
    }, remainingRef.current);
  }, []);

  const pause = useCallback(() => {
    pausedRef.current = true;
    stopAndBank();
  }, [stopAndBank]);

  const resume = useCallback(() => {
    pausedRef.current = false;
    if (!enabledRef.current) return;
    if (timerRef.current !== null || remainingRef.current <= 0) return;
    arm();
  }, [arm]);

  useEffect(() => {
    resumeRef.current = resume;
  }, [resume]);

  useEffect(() => {
    if (!enabled) return;
    remainingRef.current = delay;
    if (!pausedRef.current) resume();
    return stopAndBank;
  }, [enabled, delay, resetKey, resume, stopAndBank]);

  return { pause, resume };
}

export type { PausableTimeout, PausableTimeoutOptions };
