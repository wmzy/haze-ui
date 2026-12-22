import { css } from '@linaria/core';

import { ChevronRight } from '../icons';

const spin = css`
  transition: transform var(--haze-duration-fast) var(--haze-ease);
`;

type DisclosureChevronProps = {
  size?: number;
  className?: string;
};

export function DisclosureChevron({ size = 12, className }: DisclosureChevronProps) {
  return (
    <ChevronRight
      size={size}
      strokeWidth={36 / size}
      aria-hidden='true'
      focusable='false'
      x-class={[spin, className]}
    />
  );
}
