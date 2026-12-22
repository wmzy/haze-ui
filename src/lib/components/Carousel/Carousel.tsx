import type {
  DragEvent as ReactDragEvent,
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  PointerEvent as ReactPointerEvent,
  ReactElement,
  ReactNode,
  Ref,
} from 'react';
import type { ControlOrValue } from 'react-use-control';

import { css } from '@linaria/core';
import {
  Children,
  cloneElement,
  isValidElement,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react';
import { useControl } from 'react-use-control';

import { usePausableTimeout } from '../../utils/use-pausable-timeout';
import { usePointerDrag } from '../../utils/use-pointer-drag';

import { useStrings } from '../LocaleProvider';
import { formatString } from '../LocaleProvider/locale';
import { getDirection, inlineAxisKeys } from '../../utils/direction';

type CarouselHandle = {
  next: () => void;
  prev: () => void;
  scrollTo: (index: number) => void;
};

type CarouselProps = {
  value?: ControlOrValue<number>;
  autoPlay?: boolean;
  interval?: number;
  effect?: 'slide' | 'fade';
  pauseOnHover?: boolean;
  className?: string;
  children: ReactNode;
  ref?: Ref<CarouselHandle>;
};

const DRAG_SLOP = 4;
const DRAG_PAGE_RATIO = 0.25;

type PressState = {
  pointerId: number;
  startX: number;
  startScrollLeft: number;
  moved: boolean;
};

const wrapper = css`
  position: relative;
  overflow: hidden;
  border-radius: var(--haze-radius-lg);
`;

const track = css`
  display: flex;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scroll-behavior: smooth;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
`;

const fadeTrack = css`
  display: grid;
  overflow: hidden;

  & > * {
    grid-area: 1 / 1;
    opacity: 0;
    visibility: hidden;
    transition:
      opacity var(--haze-duration-normal) var(--haze-ease),
      visibility var(--haze-duration-normal) var(--haze-ease);
  }

  & > *:where([data-active]) {
    opacity: 1;
    visibility: visible;
  }
`;

const navBtn = css`
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  z-index: var(--haze-z-local-1);
  appearance: none;
  border: none;
  width: var(--haze-space-10);
  height: var(--haze-space-10);
  border-radius: var(--haze-radius-full);
  background: var(--haze-color-bg);
  color: var(--haze-color-text);
  font-size: var(--haze-text-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: var(--haze-shadow-md);
  transition: background var(--haze-duration-fast);

  &:hover {
    background: var(--haze-color-bg-subtle);
  }

  &:focus-visible {
    outline: none;
    box-shadow:
      var(--haze-shadow-md),
      0 0 0 3px var(--haze-color-focus-ring);

    @media (forced-colors: active) {
      outline: 2px solid Highlight;
    }
  }
`;

const prevBtn = css`
  inset-inline-start: var(--haze-space-2);

  [dir='rtl'] & {
    scale: -1 1;
  }
`;

const nextBtn = css`
  inset-inline-end: var(--haze-space-2);

  [dir='rtl'] & {
    scale: -1 1;
  }
`;

const indicators = css`
  display: flex;
  justify-content: center;
  gap: var(--haze-space-1);
  padding: var(--haze-space-2) 0;
`;

const dot = css`
  width: 0.625rem;
  height: 0.625rem;
  border-radius: var(--haze-radius-full);
  border: none;
  background: var(--haze-color-bg-muted);
  cursor: pointer;
  padding: 0.375rem;
  transition: background var(--haze-duration-fast);
`;

const dotActive = css`
  background: var(--haze-color-primary);
`;

export default function Carousel({
  value: valueControl,
  autoPlay = false,
  interval = 5000,
  effect = 'slide',
  pauseOnHover = false,
  className,
  children,
  ref,
}: CarouselProps) {
  const [current, setCurrent] = useControl(valueControl, 0);
  const trackRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const count = Children.count(children);
  const strings = useStrings('carousel');
  const fade = effect === 'fade';

  const scrollSlideTo = useCallback((index: number) => {
    const el = trackRef.current;
    const child = el?.children[index] as HTMLElement | undefined;
    child?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'start',
    });
  }, []);

  useEffect(() => {
    if (fade) return;
    scrollSlideTo(current);
  }, [current, fade, scrollSlideTo]);

  const goPrev = useCallback(
    () => setCurrent((prev) => (prev - 1 + count) % count),
    [count, setCurrent]
  );
  const goNext = useCallback(
    () => setCurrent((prev) => (prev + 1) % count),
    [count, setCurrent]
  );

  useImperativeHandle(
    ref,
    () => ({
      next: () => {
        if (count === 0) return;
        goNext();
      },
      prev: () => {
        if (count === 0) return;
        goPrev();
      },
      scrollTo: (index: number) => {
        if (count === 0) return;
        setCurrent(Math.max(0, Math.min(count - 1, Math.floor(index))));
      },
    }),
    [goNext, goPrev, count, setCurrent]
  );

  const pausedRef = useRef(false);
  const hoveredRef = useRef(false);
  const focusedRef = useRef(false);
  const draggingRef = useRef(false);

  const { pause, resume } = usePausableTimeout({
    delay: interval,
    onFire: () => setCurrent((prev) => (prev + 1) % count),
    enabled: autoPlay && count > 1,
    recurring: true,
    minRemaining: 1,
    resetKey: count,
  });

  const syncPlay = useCallback(() => {
    pausedRef.current =
      draggingRef.current ||
      (pauseOnHover && (hoveredRef.current || focusedRef.current));
    if (pausedRef.current) pause();
    else resume();
  }, [pauseOnHover, pause, resume]);

  const pressRef = useRef<PressState | null>(null);
  const suppressClickRef = useRef(false);

  const takeDragGesture = (el: HTMLDivElement) => {
    el.style.userSelect = 'none';
    if (!fade) {
      el.style.scrollBehavior = 'auto';
      el.style.scrollSnapType = 'none';
    }
  };

  const releaseDragGesture = (el: HTMLDivElement | null) => {
    if (!el) return;
    el.style.userSelect = '';
    el.style.scrollBehavior = '';
    el.style.scrollSnapType = '';
  };

  const snapBack = () => {
    if (fade) return;
    scrollSlideTo(current);
  };

  const trackDrag = usePointerDrag<HTMLDivElement>(
    (event) => event.clientX,
    (x) => {
      const press = pressRef.current;
      if (fade || !press) return;
      const el = trackRef.current;
      if (el) el.scrollLeft = press.startScrollLeft - (x - press.startX);
    },
    (x) => {
      suppressClickRef.current = true;
      const press = pressRef.current;
      if (!press) return;
      const width = trackRef.current?.getBoundingClientRect().width ?? 0;
      const threshold = Math.max(1, width * DRAG_PAGE_RATIO);
      const dx = x - press.startX;
      if (Math.abs(dx) < threshold) {
        snapBack();
        return;
      }
      const rtl = getDirection(wrapperRef.current) === 'rtl';
      if (dx > 0) {
        if (rtl) goNext();
        else goPrev();
      } else {
        if (rtl) goPrev();
        else goNext();
      }
    },
    {
      slop: DRAG_SLOP,
      onGestureStart: (event) => {
        const press = pressRef.current;
        if (press) press.moved = true;
        takeDragGesture(event.currentTarget);
      },
    }
  );

  const handleTrackPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (count <= 1 || e.button !== 0) return;
    if (!fade && e.pointerType !== 'mouse') return;
    pressRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startScrollLeft: trackRef.current?.scrollLeft ?? 0,
      moved: false,
    };
    draggingRef.current = true;
    syncPlay();
    trackDrag.onPointerDown(e);
  };

  const handleTrackPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    trackDrag.onPointerUp(e);
    const press = pressRef.current;
    if (press?.pointerId !== e.pointerId) return;
    pressRef.current = null;
    releaseDragGesture(trackRef.current);
    draggingRef.current = false;
    const wrap = wrapperRef.current;
    if (wrap) {
      const rect = wrap.getBoundingClientRect();
      const outside =
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom;
      if (outside) hoveredRef.current = false;
    }
    syncPlay();
  };

  const handleTrackPointerCancel = (e: ReactPointerEvent<HTMLDivElement>) => {
    trackDrag.onPointerCancel(e);
    const press = pressRef.current;
    if (press?.pointerId !== e.pointerId) return;
    pressRef.current = null;
    releaseDragGesture(trackRef.current);
    draggingRef.current = false;
    syncPlay();
    if (!press.moved) return;
    suppressClickRef.current = true;
    snapBack();
  };

  const handleTrackClickCapture = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (!suppressClickRef.current) return;
    suppressClickRef.current = false;
    e.preventDefault();
    e.stopPropagation();
  };

  const handleTrackDragStart = (e: ReactDragEvent<HTMLDivElement>) => {
    if (pressRef.current) e.preventDefault();
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (count <= 1) return;
    const { next: nextKey, prev: prevKey } = inlineAxisKeys(
      'horizontal',
      getDirection(wrapperRef.current)
    );
    switch (event.key) {
      case nextKey:
        event.preventDefault();
        goNext();
        return;
      case prevKey:
        event.preventDefault();
        goPrev();
        return;
      case 'Home':
        event.preventDefault();
        setCurrent(0);
        return;
      case 'End':
        event.preventDefault();
        setCurrent(count - 1);
        return;
    }
  };

  const slides =
    !fade || count === 0
      ? children
      : Children.map(children, (child, i) =>
          isValidElement(child)
            ? cloneElement(
                child as ReactElement<{
                  'data-active'?: boolean;
                  inert?: boolean;
                }>,
                {
                  'data-active': i === current ? true : undefined,
                  inert: i !== current || undefined,
                }
              )
            : child
        );

  return (
    <div
      ref={wrapperRef}
      data-slot='carousel'
      x-class={[wrapper, className]}
      role='region'
      aria-roledescription='carousel'
      aria-label={strings.label}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onPointerEnter={() => {
        hoveredRef.current = true;
        syncPlay();
      }}
      onPointerLeave={() => {
        hoveredRef.current = false;
        syncPlay();
      }}
      onFocus={() => {
        focusedRef.current = true;
        syncPlay();
      }}
      onBlur={(e) => {
        const next = e.relatedTarget;
        if (next instanceof Node && e.currentTarget.contains(next)) return;
        focusedRef.current = false;
        syncPlay();
      }}
    >
      <div
        ref={trackRef}
        data-slot='track'
        x-class={[fade ? fadeTrack : track]}
        onPointerDown={handleTrackPointerDown}
        onPointerMove={trackDrag.onPointerMove}
        onPointerUp={handleTrackPointerUp}
        onPointerCancel={handleTrackPointerCancel}
        onClickCapture={handleTrackClickCapture}
        onDragStart={handleTrackDragStart}
      >
        {slides}
      </div>
      {count > 1 && (
        <>
          <button
            type='button'
            data-slot='prev'
            x-class={[navBtn, prevBtn]}
            onClick={goPrev}
            aria-label={strings.previousSlide}
          >
            ‹
          </button>
          <button
            type='button'
            data-slot='next'
            x-class={[navBtn, nextBtn]}
            onClick={goNext}
            aria-label={strings.nextSlide}
          >
            ›
          </button>
          <div data-slot='dots' x-class={[indicators]}>
            {Array.from({ length: count }, (_, i) => (
              <button
                key={i}
                type='button'
                data-slot='dot'
                x-class={[dot, i === current && dotActive]}
                onClick={() => setCurrent(i)}
                aria-label={formatString(strings.goToSlide, { index: i + 1 })}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export type { CarouselProps, CarouselHandle };
