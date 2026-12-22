import type { ComponentPropsWithRef, ElementType } from 'react';

import { css } from '@linaria/core';

import { focusRingVisible } from '../../utils/focus-ring';
import { base, sizes, squareSizes, variants } from '../Button/styles';

type ToolbarButtonOwnProps = {
  variant?: 'solid' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  square?: boolean;
};

type ToolbarButtonProps<T extends ElementType = 'button'> = ToolbarButtonOwnProps & {
  as?: T;
} & Omit<ComponentPropsWithRef<T>, keyof ToolbarButtonOwnProps | 'as' | 'type'>;

const toolbarItem = css`
  &[aria-pressed='true'] {
    background: var(--haze-color-primary-subtle);
    color: var(--haze-color-primary);

    &:hover {
      background: var(--haze-color-bg-muted);
    }

    &:active {
      background: var(--haze-color-bg-muted);
    }
  }
`;

export default function ToolbarButton<T extends ElementType = 'button'>({
  variant = 'ghost',
  size = 'md',
  square = false,
  as,
  className,
  ...rest
}: ToolbarButtonProps<T>) {
  const sizeClass = square ? squareSizes[size] : sizes[size];
  const Tag = (as ?? 'button');
  const isNativeButton = as === undefined || as === 'button';
  return (
    <Tag
      {...(isNativeButton ? { type: 'button' as const } : {})}
      data-slot="toolbar-button"
      data-haze-toolbar-item=""
      tabIndex={-1}
      x-class={[base, focusRingVisible, variants[variant], sizeClass, toolbarItem, className]}
      {...rest}
    />
  );
}

export type { ToolbarButtonOwnProps, ToolbarButtonProps };
