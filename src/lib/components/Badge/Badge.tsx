import type { CSSProperties, ReactNode, Ref } from 'react';
import type { StatusColor } from '../../utils/status-skin';

import { base, sizes, colors } from './badge-styles';

type BadgeProps = {
  color?: StatusColor;
  size?: 'sm' | 'md';
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
  ref?: Ref<HTMLSpanElement>;
};

export default function Badge({
  color = 'default',
  size = 'md',
  className,
  style,
  children,
  ref,
}: BadgeProps) {
  return (
    <span ref={ref} data-slot="badge" x-class={[base, colors[color], sizes[size], className]} style={style}>
      {children}
    </span>
  );
}

export type { BadgeProps };
