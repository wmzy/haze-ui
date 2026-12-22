import type { ComponentPropsWithoutRef } from 'react';

import { css } from '@linaria/core';

import { useToolbarOrientation } from './ToolbarContext';

type ToolbarSeparatorProps = {
  className?: string;
} & Omit<ComponentPropsWithoutRef<'div'>, 'className' | 'children'>;

const separator = css`
  flex: none;
  align-self: stretch;
  inline-size: 1px;
  margin-block: var(--haze-space-1);
  background: var(--haze-color-border);
`;

const horizontalRule = css`
  inline-size: auto;
  block-size: 1px;
  margin-block: 0;
  margin-inline: var(--haze-space-1);
`;

export default function ToolbarSeparator({ className, ...rest }: ToolbarSeparatorProps) {
  const verticalToolbar = useToolbarOrientation() === 'vertical';
  return (
    <div
      data-slot="separator"
      role="separator"
      aria-orientation={verticalToolbar ? 'horizontal' : 'vertical'}
      x-class={[separator, verticalToolbar && horizontalRule, className]}
      {...rest}
    />
  );
}

export type { ToolbarSeparatorProps };
