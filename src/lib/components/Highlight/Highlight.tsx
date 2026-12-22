import type { ComponentPropsWithoutRef } from 'react';

import { findMatchRanges, splitMatchSegments } from '../../utils/text-match';

import Mark from '../Mark/Mark';

type HighlightProps = {
  children: string;
  highlight: string | string[];
  caseSensitive?: boolean;
  color?: 'warning' | 'primary' | 'success' | 'danger';
} & Omit<ComponentPropsWithoutRef<'mark'>, 'children' | 'color'>;

export default function Highlight({
  children,
  highlight,
  caseSensitive = false,
  color,
  ...rest
}: HighlightProps) {
  const ranges = findMatchRanges(children, highlight, { caseSensitive });
  if (ranges.length === 0) {
    return <>{children}</>;
  }

  return (
    <>
      {splitMatchSegments(children, ranges).map((segment, index) =>
        segment.match ? (
          <Mark key={index} data-slot='highlight' color={color} {...rest}>
            {segment.text}
          </Mark>
        ) : (
          segment.text
        )
      )}
    </>
  );
}

export type { HighlightProps };
