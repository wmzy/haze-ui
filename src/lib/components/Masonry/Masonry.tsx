import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import { isValidElement, Children, useMemo } from 'react';
import { css } from '@linaria/core';

import { distributeIndices } from './masonry-distribute';

type MasonryProps = {
  columns?: number;
  gap?: number;
  children: ReactNode;
} & Omit<ComponentPropsWithoutRef<'div'>, 'children'>;

const base = css`
  display: flex;
  align-items: flex-start;
  width: 100%;
`;

const column = css`
  flex: 1 1 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: inherit;
`;

const item = css`
  break-inside: avoid;
`;

export default function Masonry({
  columns = 3,
  gap = 4,
  children,
  className,
  ...rest
}: MasonryProps) {
  const items = useMemo(() => Children.toArray(children), [children]);
  const columnCount = Math.max(1, Math.floor(columns));
  const distribution = useMemo(
    () => distributeIndices(items.length, columnCount),
    [items.length, columnCount]
  );

  return (
    <div
      data-slot="masonry"
      x-class={[base, className]}
      style={{ gap: `var(--haze-space-${gap})` }}
      {...rest}
    >
      {distribution.map((indices, columnIndex) => (
        <div key={columnIndex} data-slot="column" x-class={[column]}>
          {indices.map((index) => {
            const child = items[index];
            if (child == null) return null;
            return (
              <div
                key={isValidElement(child) ? child.key : index}
                data-slot="item"
                x-class={[item]}
              >
                {child}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export type { MasonryProps };
