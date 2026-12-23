import {useCallback, useEffect, useLayoutEffect, useMemo, useRef} from 'react';


type UseHoverIntentOptions<T> = {
  openDelay: number;
  closeDelay: number;
  isOpen?: () => boolean;
  onOpen: (target: T) => void;
  onClose: () => void;
};

type HoverIntent<T> = {
  scheduleOpen: (target: T) => void;
  scheduleClose: () => void;
  cancel: () => void;
};

export function useHoverIntent<T = void>({
  openDelay,
  closeDelay,
  isOpen,
  onOpen,
  onClose,
}: UseHoverIntentOptions<T>): HoverIntent<T> {
  const optionsRef = useRef<UseHoverIntentOptions<T>>({openDelay, closeDelay, isOpen, onOpen, onClose});
  // Layout phase, not passive: a state change committed outside a discrete
  // event (e.g. the open timer) reaches the DOM before passive effects flush,
  // and a pointer event handled in that gap must already see the new isOpen.
  useLayoutEffect(() => {
    optionsRef.current = {openDelay, closeDelay, isOpen, onOpen, onClose};
  });

  const openTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (openTimerRef.current !== null) window.clearTimeout(openTimerRef.current);
    if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const scheduleOpen = useCallback(
    (target: T) => {
      clearTimers();
      const {openDelay: dwell, isOpen: open, onOpen: openNow} = optionsRef.current;
      if (open?.()) return;
      openTimerRef.current = window.setTimeout(() => {
        openTimerRef.current = null;
        openNow(target);
      }, dwell);
    },
    [clearTimers]
  );

  const scheduleClose = useCallback(() => {
    clearTimers();
    const {closeDelay: grace, isOpen: open, onClose: closeNow} = optionsRef.current;
    if (open && !open()) return;
    if (grace <= 0) {
      closeNow();
      return;
    }
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      closeNow();
    }, grace);
  }, [clearTimers]);

  const intent = useMemo<{scheduleOpen: (target: T) => void; scheduleClose: () => void; cancel: () => void}>(
    () => ({scheduleOpen, scheduleClose, cancel: clearTimers}),
    [scheduleOpen, scheduleClose, clearTimers]
  );
  return intent;
}

export type {UseHoverIntentOptions, HoverIntent};
