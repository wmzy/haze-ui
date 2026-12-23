import type { ComponentPropsWithoutRef, ReactNode, Ref } from 'react';

import { css } from '@linaria/core';
import { useEffect, useRef, useState } from 'react';

import { connectResizeObserver } from '../../utils/connect-resize-observer';
import { useMergedRefs } from '../../utils/refs';

import { useScrollAreaContext } from './ScrollAreaContext';

type ScrollViewportProps = {
  className?: string;
  children: ReactNode;
  ref?: Ref<HTMLDivElement>;
} & Omit<ComponentPropsWithoutRef<'div'>, 'children'>;

const viewport = css`
  flex: 1;
  min-height: 0;
  overflow: auto;

  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }

  &:focus-visible {
    outline: none;
    box-shadow: inset 0 0 0 2px var(--haze-color-focus-ring);
  }
`;

export default function ScrollViewport({
  className,
  children,
  ref,
  ...restProps
}: ScrollViewportProps) {
  const { setViewport, label } = useScrollAreaContext();
  const innerRef = useRef<HTMLDivElement | null>(null);
  const [scrollable, setScrollable] = useState(false);
  const observerRef = useRef<ResizeObserver | null>(null);

  useEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    const measure = () => {
      const next =
        el.scrollHeight > el.clientHeight || el.scrollWidth > el.clientWidth;
      setScrollable((prev) => (prev === next ? prev : next));
    };
    measure();
    el.addEventListener('scroll', measure, { passive: true });
    connectResizeObserver({
      observerRef,
      node: el,
      box: 'content-box',
      enabled: true,
      onEntry: measure,
    });
    const observer = observerRef.current;
    return () => {
      el.removeEventListener('scroll', measure);
      observer?.disconnect();
    };
  }, []);

  const mergedRef = useMergedRefs(ref, innerRef, setViewport);

  const {
    tabIndex,
    'aria-label': ariaLabel,
    ...rest
  } = restProps;
  const resolvedTabIndex =
    tabIndex !== undefined ? tabIndex : scrollable ? 0 : undefined;

  return (
    <div
      ref={mergedRef}
      data-slot='scroll-viewport'
      data-scrollable={scrollable ? 'true' : 'false'}
      tabIndex={resolvedTabIndex}
      aria-label={ariaLabel ?? label}
      x-class={[viewport, className]}
      {...rest}
    >
      {children}
    </div>
  );
}

export type { ScrollViewportProps };
