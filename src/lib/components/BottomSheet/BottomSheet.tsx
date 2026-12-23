import type {
  CSSProperties,
  PointerEvent as ReactPointerEvent,
  ReactNode,
  ComponentPropsWithoutRef,
  Ref,
} from 'react';
import type { ControlOrValue } from 'react-use-control';

import { useControl } from 'react-use-control';
import { css } from '@linaria/core';
import { useCallback, useEffect, useRef } from 'react';

import { useFocusScope } from '../../utils/focus-scope';
import { useOverlayHandle } from '../../utils/native-dialog';
import { presenceOverlayFade } from '../../utils/dialog-skin';
import {
  capturePointer,
  releasePointerCaptureSafe,
} from '../../utils/pointer-capture';
import { Presence } from '../../utils/presence';
import { useMergedRefs } from '../../utils/refs';
import { animateSpring } from '../../utils/spring';
import { useTouchScrollGuard } from '../../utils/touch-scroll-guard';
import { useViewTransitionFlip } from '../../utils/view-transition';
import { useVisualViewportInset } from '../../utils/viewport';

type BottomSheetHandle = {
  open: () => void;
  close: () => void;
  focusTrigger: () => void;
};

type BottomSheetProps = {
  open?: ControlOrValue<boolean>;
  onClose?: () => void;
  viewTransition?: boolean;
  swipeToDismiss?: boolean;
  virtualKeyboard?: boolean;
  children: ReactNode;
  className?: string;
  ref?: Ref<BottomSheetHandle>;
} & Omit<ComponentPropsWithoutRef<'div'>, 'children'>;

const overlay = css`
  position: fixed;
  inset: 0;
  background: var(--haze-color-scrim);
  z-index: var(--haze-z-overlay);
  display: flex;
  align-items: flex-end;
  justify-content: center;
`;

const sheet = css`
  box-sizing: border-box;
  background: var(--haze-color-bg);
  border-radius: var(--haze-radius-xl) var(--haze-radius-xl) 0 0;
  padding: var(--haze-space-4) var(--haze-space-6)
    calc(var(--haze-space-4) + env(safe-area-inset-bottom));
  max-width: var(--haze-sheet-max-width, 640px);
  width: 100%;
  max-height: var(--haze-sheet-max-height, 80vh);
  overflow-y: auto;
  font-family: var(--haze-font-sans);
  color: var(--haze-color-text);
  box-shadow: var(--haze-shadow-xl);
  transform: translateY(0);
  transition: transform var(--haze-duration-fast) var(--haze-ease);

  [data-state='open'] & {
    animation: haze-sheet-in var(--haze-duration-normal) var(--haze-ease);
  }

  [data-state='closed'] & {
    transform: translateY(100%);
    animation: haze-sheet-out var(--haze-duration-fast) var(--haze-ease);
  }

  @starting-style {
    [data-state='open'] & {
      transform: translateY(100%);
    }
  }

  @keyframes haze-sheet-in {
    from {
      transform: translateY(100%);
    }
  }

  @keyframes haze-sheet-out {
    to {
      transform: translateY(100%);
    }
  }

  @media (forced-colors: active) {
    border: 1px solid CanvasText;
    border-bottom: none;
  }
`;

const handle = css`
  width: 2rem;
  height: 0.25rem;
  background: var(--haze-color-border);
  border-radius: var(--haze-radius-full);
  margin: 0 auto var(--haze-space-4);

  @media (forced-colors: active) {
    background: CanvasText;
  }
`;

const swipeable = css`
  touch-action: pan-y;
  overscroll-behavior-y: none;
`;

const SWIPE_DISMISS_DISTANCE = 88;
const SWIPE_SLOP = 8;

type SwipeState = {
  pointerId: number;
  startY: number;
  dragging: boolean;
  lastY: number;
  lastTime: number;
  startTime: number;
  velocity: number;
};

function isAtScrollTop(target: EventTarget | null, root: HTMLElement): boolean {
  let node: Element | null = target instanceof Element ? target : null;
  while (node) {
    if (node.scrollTop > 0) return false;
    if (node === root) return true;
    node = node.parentElement;
  }
  return true;
}

export default function BottomSheet({
  open: openControl,
  onClose,
  viewTransition = false,
  swipeToDismiss = false,
  virtualKeyboard = false,
  children,
  className,
  style,
  ref,
  ...rest
}: BottomSheetProps) {
  const [open, setOpen] = useControl(openControl, false);
  const flipOpen = useViewTransitionFlip(viewTransition, setOpen);
  const handleClose = useCallback(() => {
    flipOpen(false);
    onClose?.();
  }, [flipOpen, onClose]);
  useOverlayHandle({ open, flipOpen, close: handleClose, ref });
  const setScope = useFocusScope({ enabled: open, trapped: true });

  const kbInset = useVisualViewportInset(virtualKeyboard && open);
  const keyboardStyle = virtualKeyboard
    ? ({
        '--haze-sheet-kb-inset': `${kbInset}px`,
        maxHeight: `min(80dvh, calc(100dvh - ${kbInset}px))`,
        ...(kbInset > 0 ? { transform: `translateY(${-kbInset}px)` } : null),
      } as CSSProperties)
    : undefined;

  const sheetRef = useRef<HTMLDivElement | null>(null);
  const setSheet = useMergedRefs(setScope, sheetRef);
  const swipeRef = useRef<SwipeState | null>(null);
  const springCancelRef = useRef<(() => void) | null>(null);

  const cancelSpring = useCallback(() => {
    springCancelRef.current?.();
    springCancelRef.current = null;
  }, []);

  const {claim: claimScrollGuard, release: releaseScrollGuard} =
    useTouchScrollGuard((event) => {
      const swipe = swipeRef.current;
      const sheet = sheetRef.current;
      if (!swipe || !sheet || event.touches.length !== 1) return false;
      const [touch] = event.touches;
      if (!touch) return false;
      const dy = touch.clientY - swipe.startY;
      if (dy <= 0) return false;
      if (!swipe.dragging && !isAtScrollTop(event.target, sheet)) return false;
      return swipe.dragging || dy > SWIPE_SLOP;
    });

  const takeGesture = (sheet: HTMLDivElement, pointerId: number) => {
    cancelSpring();
    capturePointer(sheet, pointerId);
    sheet.style.transition = 'none';
    sheet.style.userSelect = 'none';
    claimScrollGuard();
  };

  const releaseGesture = (sheet: HTMLDivElement, pointerId: number) => {
    releasePointerCaptureSafe(sheet, pointerId);
    sheet.style.userSelect = '';
    releaseScrollGuard();
  };

  const springBack = (
    sheet: HTMLDivElement,
    fromOffset = 0,
    velocity = 0
  ) => {
    cancelSpring();
    const rest = kbInset > 0 ? -kbInset : 0;
    const from = fromOffset - kbInset;
    if (Math.abs(velocity) > 0.35) {
      sheet.style.transition = 'none';
      springCancelRef.current = animateSpring({
        from,
        to: rest,
        velocity: velocity * 1000,
        onUpdate: (value) => {
          sheet.style.transform =
            Math.abs(value) < 0.05 && rest === 0
              ? ''
              : `translateY(${value}px)`;
        },
        onComplete: () => {
          sheet.style.transition = '';
          sheet.style.transform = rest === 0 ? '' : `translateY(${rest}px)`;
          springCancelRef.current = null;
        },
        skip: () =>
          typeof window.matchMedia === 'function' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      });
      return;
    }
    sheet.style.transition =
      'transform var(--haze-duration-fast) var(--haze-ease)';
    sheet.style.transform = kbInset > 0 ? `translateY(${-kbInset}px)` : '';
    const clear = (event: TransitionEvent) => {
      if (event.target !== sheet) return;
      sheet.style.transition = '';
      sheet.removeEventListener('transitionend', clear);
    };
    sheet.addEventListener('transitionend', clear);
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || swipeRef.current) return;
    cancelSpring();
    swipeRef.current = {
      pointerId: e.pointerId,
      startY: e.clientY,
      dragging: false,
      lastY: e.clientY,
      lastTime: e.timeStamp,
      startTime: e.timeStamp,
      velocity: 0,
    };
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const swipe = swipeRef.current;
    const sheet = sheetRef.current;
    if (!swipe || !sheet || swipe.pointerId !== e.pointerId) return;
    const dy = e.clientY - swipe.startY;
    const dt = e.timeStamp - swipe.lastTime;
    if (dt > 0) {
      swipe.velocity = (e.clientY - swipe.lastY) / dt;
      swipe.lastY = e.clientY;
      swipe.lastTime = e.timeStamp;
    }
    if (!swipe.dragging) {
      if (dy <= SWIPE_SLOP || !isAtScrollTop(e.target, sheet)) return;
      swipe.dragging = true;
      takeGesture(sheet, e.pointerId);
    }
    sheet.style.transform = `translateY(${Math.max(0, dy) - kbInset}px)`;
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const swipe = swipeRef.current;
    const sheet = sheetRef.current;
    if (!swipe || !sheet || swipe.pointerId !== e.pointerId) return;
    swipeRef.current = null;
    releaseGesture(sheet, e.pointerId);
    if (!swipe.dragging) return;
    const threshold = Math.max(
      1,
      Math.min(SWIPE_DISMISS_DISTANCE, sheet.getBoundingClientRect().height / 4)
    );
    const offset = Math.max(0, e.clientY - swipe.startY);
    const velocity = e.timeStamp - swipe.startTime >= 24 ? swipe.velocity : 0;
    sheet.style.transition = '';
    if (
      offset >= threshold ||
      (velocity > 0.6 && offset > threshold * 0.5)
    ) {
      cancelSpring();
      handleClose();
      return;
    }
    springBack(sheet, offset, velocity);
  };

  const handlePointerCancel = (e: ReactPointerEvent<HTMLDivElement>) => {
    const swipe = swipeRef.current;
    const sheet = sheetRef.current;
    if (!swipe || !sheet || swipe.pointerId !== e.pointerId) return;
    swipeRef.current = null;
    releaseGesture(sheet, e.pointerId);
    if (swipe.dragging) springBack(sheet, 0, 0);
  };

  useEffect(() => {
    if (open) return;
    cancelSpring();
    swipeRef.current = null;
    const sheet = sheetRef.current;
    if (sheet) {
      sheet.style.userSelect = '';
      sheet.style.transition = '';
    }
    releaseScrollGuard();
  }, [open, releaseScrollGuard, cancelSpring]);

  useEffect(() => cancelSpring, [cancelSpring]);

  return (
    <Presence present={open}>
      <div
        data-slot='mask'
        x-class={[overlay, presenceOverlayFade, className]}
        onClick={() => {
          if (open) handleClose();
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && open) handleClose();
        }}
      >
        <div
          ref={setSheet}
          data-slot='content'
          role="dialog"
          aria-modal="true"
          x-class={[sheet, swipeToDismiss && swipeable]}
          style={{ ...style, ...keyboardStyle }}
          {...rest}
          {...(swipeToDismiss && {
            onPointerDown: handlePointerDown,
            onPointerMove: handlePointerMove,
            onPointerUp: handlePointerUp,
            onPointerCancel: handlePointerCancel,
          })}
          onClick={(e) => e.stopPropagation()}
        >
          <div data-slot='handle' x-class={[handle]} />
          {children}
        </div>
      </div>
    </Presence>
  );
}

export type { BottomSheetProps, BottomSheetHandle };
