import type { ComponentPropsWithoutRef, ReactNode, Ref } from 'react';

import type { ScrollbarMode } from './ScrollAreaContext';

import { css } from '@linaria/core';
import { Children, isValidElement, useState } from 'react';

import { ScrollAreaProvider } from './ScrollAreaContext';
import Scrollbar from './Scrollbar';
import ScrollThumb from './ScrollThumb';
import ScrollViewport from './ScrollViewport';

type ScrollAreaProps = {
  maxHeight?: number | string;
  type?: ScrollbarMode;
  label?: string;
  className?: string;
  children: ReactNode;
  ref?: Ref<HTMLDivElement>;
} & Omit<ComponentPropsWithoutRef<'div'>, 'children'>;

const root = css`
  position: relative;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  font-family: var(--haze-font-sans);
`;

const isElementOfType = (child: ReactNode, type: unknown) =>
  isValidElement(child) && child.type === type;

export default function ScrollArea({
  maxHeight,
  type = 'hover',
  label,
  className,
  children,
  ref,
  style: consumerStyle,
  ...rest
}: ScrollAreaProps) {
  const [viewport, setViewport] = useState<HTMLDivElement | null>(null);

  const style =
    maxHeight !== undefined
      ? {
          ...consumerStyle,
          maxHeight:
            typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight,
        }
      : consumerStyle;

  const kids = Children.toArray(children);
  const hasViewport = kids.some((child) => isElementOfType(child, ScrollViewport));
  const hasScrollbar =
    kids.some((child) => isElementOfType(child, Scrollbar)) ||
    kids.some((child) => isElementOfType(child, ScrollThumb));
  const compound = hasViewport || hasScrollbar;

  return (
    <div
      ref={ref}
      data-slot='scroll-area'
      data-type={type}
      x-class={[root, className]}
      style={style}
      {...rest}
    >
      <ScrollAreaProvider value={{ mode: type, viewport, setViewport, label }}>
        {compound ? children : <ScrollViewport>{children}</ScrollViewport>}
        {!hasScrollbar && (
          <>
            <Scrollbar orientation='vertical' />
            <Scrollbar orientation='horizontal' />
          </>
        )}
      </ScrollAreaProvider>
    </div>
  );
}

export type { ScrollAreaProps };
