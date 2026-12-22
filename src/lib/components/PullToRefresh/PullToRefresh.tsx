import type {
  PointerEvent as ReactPointerEvent,
  ReactNode,
  ComponentPropsWithoutRef,
  Ref,
} from 'react';

import { useCallback, useRef, useState } from 'react';
import { css } from '@linaria/core';

import Spinner from '../Spinner/Spinner';
import {
  capturePointer,
  releasePointerCaptureSafe,
} from '../../utils/pointer-capture';
import { useTouchScrollGuard } from '../../utils/touch-scroll-guard';

type PullToRefreshPhase =
  | 'idle'
  | 'pulling'
  | 'ready'
  | 'refreshing';

type PullToRefreshIndicatorInfo = {
  phase: PullToRefreshPhase;
  progress: number;
};

type PullToRefreshProps = {
  onRefresh: () => Promise<unknown> | void;
  children: ReactNode;
  distance?: number;
  disabled?: boolean;
  canRefresh?: () => boolean;
  indicator?: (info: PullToRefreshIndicatorInfo) => ReactNode;
  pullingText?: ReactNode;
  readyText?: ReactNode;
  refreshingText?: ReactNode;
  ref?: Ref<HTMLDivElement>;
} & Omit<ComponentPropsWithoutRef<'div'>, 'children'>;

const container = css`
  position: relative;
  overflow: hidden;
  font-family: var(--haze-font-sans);
`;

const head = css`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding-bottom: var(--haze-space-3);
  color: var(--haze-color-text-muted);
  transition: transform var(--haze-duration-normal) var(--haze-ease);

  &[data-phase='pulling'],
  &[data-phase='ready'] {
    transition: none;
  }

  &[data-phase='ready'],
  &[data-phase='refreshing'] {
    color: var(--haze-color-primary);
  }

  pointer-events: none;
`;

const indicatorRow = css`
  display: inline-flex;
  align-items: center;
  gap: var(--haze-space-2);
  font-size: var(--haze-text-sm);
  white-space: nowrap;
`;

const arrow = css`
  width: var(--haze-space-4);
  height: var(--haze-space-4);
  transition: transform var(--haze-duration-fast) var(--haze-ease);

  [data-phase='ready'] & {
    transform: rotate(180deg);
  }
`;

const content = css`
  position: relative;
  transition: transform var(--haze-duration-normal) var(--haze-ease);
`;

const contentDragging = css`
  transition: none;
  user-select: none;
`;

const DEFAULT_DISTANCE = 64;
const PULL_SLOP = 8;
const MAX_TRAVEL = 2;

type Gesture = {
  pointerId: number;
  startX: number;
  startY: number;
  dragging: boolean;
  offset: number;
};

function isScrollChainAtTop(target: EventTarget | null): boolean {
  let node: Element | null = target instanceof Element ? target : null;
  while (node) {
    if (node.scrollTop > 0) return false;
    node = node.parentElement;
  }
  return true;
}

export default function PullToRefresh({
  onRefresh,
  children,
  distance = DEFAULT_DISTANCE,
  disabled = false,
  canRefresh,
  indicator,
  pullingText = 'Pull to refresh',
  readyText = 'Release to refresh',
  refreshingText = 'Refreshing…',
  className,
  ref,
  ...rest
}: PullToRefreshProps) {
  const [phase, setPhase] = useState<PullToRefreshPhase>('idle');
  const [offset, setOffset] = useState(0);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const gestureRef = useRef<Gesture | null>(null);

  const pullAllowed = useCallback(
    (target: EventTarget | null) =>
      canRefresh ? canRefresh() : isScrollChainAtTop(target),
    [canRefresh],
  );

  const {claim: claimScrollGuard, release: releaseScrollGuard} =
    useTouchScrollGuard((event) => {
      const gesture = gestureRef.current;
      if (!gesture || event.touches.length !== 1) return false;
      const [touch] = event.touches;
      if (!touch) return false;
      const dx = touch.clientX - gesture.startX;
      const dy = touch.clientY - gesture.startY;
      if (dy <= 0 || Math.abs(dx) > Math.abs(dy)) return false;
      return gesture.dragging || (dy > PULL_SLOP && pullAllowed(event.target));
    });

  const takeGesture = (content: HTMLDivElement, pointerId: number) => {
    capturePointer(content, pointerId);
    claimScrollGuard();
  };

  const releaseGesture = (pointerId: number) => {
    const content = contentRef.current;
    if (content) releasePointerCaptureSafe(content, pointerId);
    releaseScrollGuard();
  };

  const startRefresh = async () => {
    setPhase('refreshing');
    setOffset(distance);
    try {
      await onRefresh();
    } catch {
    }
    setPhase('idle');
    setOffset(0);
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (disabled || phase === 'refreshing') return;
    if (e.button !== 0 || gestureRef.current) return;
    gestureRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      dragging: false,
      offset: 0,
    };
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const gesture = gestureRef.current;
    const content = contentRef.current;
    if (!gesture || !content || gesture.pointerId !== e.pointerId) return;
    const dx = e.clientX - gesture.startX;
    const dy = e.clientY - gesture.startY;
    if (!gesture.dragging) {
      if (dy <= PULL_SLOP || Math.abs(dx) > Math.abs(dy)) return;
      if (!pullAllowed(e.target)) return;
      gesture.dragging = true;
      takeGesture(content, e.pointerId);
    }
    const raw = Math.max(0, dy);
    const damped = raw <= distance ? raw : distance + (raw - distance) / 2;
    const next = Math.min(damped, distance * MAX_TRAVEL);
    gesture.offset = next;
    setOffset(next);
    setPhase(next >= distance ? 'ready' : 'pulling');
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const gesture = gestureRef.current;
    if (gesture?.pointerId !== e.pointerId) return;
    gestureRef.current = null;
    releaseGesture(e.pointerId);
    if (!gesture.dragging) return;
    if (gesture.offset >= distance) {
      void startRefresh();
    } else {
      setPhase('idle');
      setOffset(0);
    }
  };

  const handlePointerCancel = (e: ReactPointerEvent<HTMLDivElement>) => {
    const gesture = gestureRef.current;
    if (gesture?.pointerId !== e.pointerId) return;
    gestureRef.current = null;
    releaseGesture(e.pointerId);
    if (gesture.dragging) {
      setPhase('idle');
      setOffset(0);
    }
  };

  const dragging = phase === 'pulling' || phase === 'ready';
  const progress = Math.min(1, offset / distance);

  const defaultIndicator = (
    <>
      {phase === 'refreshing' ? (
        <Spinner size='sm' />
      ) : (
        <svg x-class={[arrow]} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 4v14m0 0 6-6m-6 6-6-6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
      <span>
        {phase === 'refreshing'
          ? refreshingText
          : phase === 'ready'
            ? readyText
            : pullingText}
      </span>
    </>
  );

  return (
    <div
      ref={ref}
      data-slot='container'
      aria-busy={phase === 'refreshing' || undefined}
      x-class={[container, className]}
      {...rest}
    >
      <div
        data-slot='head'
        data-phase={phase}
        aria-hidden={phase !== 'refreshing' || undefined}
        x-class={[head]}
        style={{
          height: distance,
          transform: `translateY(${offset - distance}px)`,
        }}
      >
        <div data-slot='indicator' x-class={[indicatorRow]}>
          {indicator ? indicator({ phase, progress }) : defaultIndicator}
        </div>
      </div>
      <div
        ref={contentRef}
        data-slot='content'
        x-class={[content, dragging && contentDragging]}
        style={{ transform: `translateY(${offset}px)` }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
      >
        {children}
      </div>
    </div>
  );
}

export type { PullToRefreshProps, PullToRefreshPhase, PullToRefreshIndicatorInfo };
