import { useCallback, useEffect, useRef, useState } from 'react';

type UseIdleOptions = {
  timeout?: number;

  events?: (keyof WindowEventMap)[];

  element?: HTMLElement | Window | null | undefined;

  initialState?: boolean;
};

type UseIdleResult = {
  idle: boolean;
  lastActive: number;
};

const DEFAULT_EVENTS: (keyof WindowEventMap)[] = [
  'mousemove',
  'mousedown',
  'resize',
  'keydown',
  'touchstart',
  'wheel',
  'pointerdown',
];

export function useIdle(options?: UseIdleOptions): UseIdleResult {
  const {
    timeout = 60_000,
    events = DEFAULT_EVENTS,
    element,
    initialState = false,
  } = options ?? {};

  const [idle, setIdle] = useState(initialState);
  const [lastActive, setLastActive] = useState(() => Date.now());
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const scheduleTimer = useCallback(() => {
    clearTimer();
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setIdle(true);
    }, timeout);
  }, [timeout, clearTimer]);

  const eventsKey = events.join(' ');

  useEffect(() => {
    const target = (element ??
      (typeof document !== 'undefined' ? document : null));
    if (!target || typeof target.addEventListener !== 'function') return;

    const onEvent = () => {
      const now = Date.now();
      setLastActive(now);
      setIdle(false);
      scheduleTimer();
    };
    const onVisibility = () => {
      if (document.visibilityState === 'visible') onEvent();
    };

    const win = typeof window !== 'undefined' ? window : null;
    const attach: [EventTarget, string][] = events.map((ev) =>
      ev === 'resize' && element === undefined && win !== null
        ? [win, ev]
        : [target, ev]
    );
    for (const [t, ev] of attach) t.addEventListener(ev, onEvent, true);
    document.addEventListener('visibilitychange', onVisibility);

    scheduleTimer();

    return () => {
      for (const [t, ev] of attach) t.removeEventListener(ev, onEvent, true);
      document.removeEventListener('visibilitychange', onVisibility);
      clearTimer();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- events 走 eventsKey
  }, [eventsKey, element, scheduleTimer, clearTimer]);

  return { idle, lastActive };
}

export type { UseIdleOptions, UseIdleResult };
