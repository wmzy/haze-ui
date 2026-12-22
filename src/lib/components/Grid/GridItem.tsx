import type { ReactNode } from 'react';

import { lgSpans, mdSpans, smSpans, spanClasses } from './grid-item-styles';

type GridItemProps = {
  span?: number;
  start?: number;
  sm?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
  md?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
  lg?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
  className?: string;
  children: ReactNode;
};

export default function GridItem({
  span = 1,
  start,
  sm,
  md,
  lg,
  className,
  children,
}: GridItemProps) {
  const responsive = sm !== undefined || md !== undefined || lg !== undefined;
  const spanClass = responsive
    ? spanClasses[span as keyof typeof spanClasses]
    : undefined;
  const style = spanClass
    ?
      start !== undefined
      ? { gridColumnStart: `${start}` }
      : undefined
    : { gridColumn: start ? `${start} / span ${span}` : `span ${span}` };

  return (
    <div
      data-slot='grid-item'
      x-class={[
        spanClass,
        sm !== undefined && smSpans[sm],
        md !== undefined && mdSpans[md],
        lg !== undefined && lgSpans[lg],
        className,
      ]}
      style={style}
    >
      {children}
    </div>
  );
}

export type { GridItemProps };
