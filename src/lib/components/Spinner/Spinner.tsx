import type { Ref } from 'react';

import { css } from '@linaria/core';

import { SpinnerGlyph, spinAnimation } from '../../utils/spinner-glyph';

import { useStrings } from '../LocaleProvider';

type SpinnerProps = {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  ref?: Ref<HTMLSpanElement>;
};

const base = css`
  display: inline-flex;

  @media (forced-colors: active) {
    & svg circle {
      stroke: GrayText;
    }

    & svg path {
      stroke: CanvasText;
    }
  }
`;


const sizes = {
  sm: css`
    width: var(--haze-space-4);
    height: var(--haze-space-4);
  `,
  md: css`
    width: var(--haze-space-6);
    height: var(--haze-space-6);
  `,
  lg: css`
    width: var(--haze-space-8);
    height: var(--haze-space-8);
  `,
} as const;

export default function Spinner({
  size = 'md',
  className,
  ref,
}: SpinnerProps) {
  const strings = useStrings('spinner');
  return (
    <span
      ref={ref}
      data-slot='spinner'
      role="status"
      aria-label={strings.loading}
      x-class={[base, spinAnimation, sizes[size], className]}
    >
      <SpinnerGlyph />
    </span>
  );
}

export type { SpinnerProps };
