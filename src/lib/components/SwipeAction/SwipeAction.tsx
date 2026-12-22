import type { ReactNode } from 'react';

import { useState, useRef } from 'react';
import { css } from '@linaria/core';

import { clamp } from '../../utils/math';
import { usePointerDrag } from '../../utils/use-pointer-drag';

type SwipeActionProps = {
  left?: ReactNode;
  right?: ReactNode;
  children: ReactNode;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  threshold?: number;
  className?: string;
};

const wrapper = css`
  position: relative;
  overflow: hidden;
  font-family: var(--haze-font-sans);
`;

const actionsLeft = css`
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  display: flex;
  align-items: center;
`;

const actionsRight = css`
  position: absolute;
  top: 0;
  right: 0;
  height: 100%;
  display: flex;
  align-items: center;
`;

const content = css`
  position: relative;
  background: var(--haze-color-bg);
  transition: transform var(--haze-duration-normal) ease;
  touch-action: pan-y;
  user-select: none;
`;

const MAX_OFFSET = 120;

export default function SwipeAction({
  left,
  right,
  children,
  onSwipeLeft,
  onSwipeRight,
  threshold = 80,
  className,
}: SwipeActionProps) {
  const [offset, setOffset] = useState(0);
  const startXRef = useRef<number | null>(null);

  const drag = usePointerDrag<HTMLDivElement, number>(
    (event) => event.clientX,
    (x) => {
      if (startXRef.current === null) {
        startXRef.current = x;
        setOffset(0);
        return;
      }
      setOffset(clamp(x - startXRef.current, -MAX_OFFSET, MAX_OFFSET));
    },
    (x) => {
      const start = startXRef.current;
      startXRef.current = null;
      if (start !== null) {
        const dx = clamp(x - start, -MAX_OFFSET, MAX_OFFSET);
        if (dx > threshold) onSwipeRight?.();
        else if (dx < -threshold) onSwipeLeft?.();
      }
      setOffset(0);
    }
  );

  return (
    <div data-slot='swipe-action' x-class={[wrapper, className]}>
      {left && <div x-class={[actionsLeft]}>{left}</div>}
      {right && <div x-class={[actionsRight]}>{right}</div>}
      <div
        data-slot='content'
        x-class={[content]}
        style={{ transform: `translateX(${offset}px)` }}
        onPointerDown={drag.onPointerDown}
        onPointerMove={drag.onPointerMove}
        onPointerUp={drag.onPointerUp}
        onPointerCancel={(event) => {
          drag.onPointerCancel(event);
          setOffset(0);
          startXRef.current = null;
        }}
      >
        {children}
      </div>
    </div>
  );
}

export type { SwipeActionProps };
