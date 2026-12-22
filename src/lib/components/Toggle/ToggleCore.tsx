import type {
  ComponentPropsWithRef,
  ComponentPropsWithoutRef,
  ElementType,
  MouseEvent,
} from 'react';

import { css } from '@linaria/core';

import { focusRingVisible } from '../../utils/focus-ring';
import { ghostVariant, solidVariant } from '../../utils/button-variant-skin';
import { base, sizes, squareSizes } from '../Button/styles';

type ToggleCoreOwnProps = {
  pressed: boolean;
  onPressedChange: (pressed: boolean) => void;
  onNativeClick?: ComponentPropsWithoutRef<'button'>['onClick'];
  size?: 'sm' | 'md' | 'lg';
  square?: boolean;
  className?: string;
};

type ToggleCoreProps<T extends ElementType = 'button'> = ToggleCoreOwnProps & {
  as?: T;
} & Omit<ComponentPropsWithRef<T>, keyof ToggleCoreOwnProps | 'as' | 'type' | 'aria-pressed'>;

const surfaces = {
  rest: ghostVariant,
  pressed: solidVariant,
} as const;

const pressedForcedColors = css`
  @media (forced-colors: active) {
    &[data-slot='toggle'] {
      background: Highlight;
      color: HighlightText;

      &:hover,
      &:active {
        background: Highlight;
      }

      &:disabled {
        color: GrayText;
      }
    }
  }
`;

export default function ToggleCore<T extends ElementType = 'button'>({
  pressed,
  onPressedChange,
  onNativeClick,
  size = 'md',
  square = false,
  as,
  className,
  ...rest
}: ToggleCoreProps<T>) {
  const sizeClass = square ? squareSizes[size] : sizes[size];
  const Tag = (as ?? 'button');
  const isNativeButton = as === undefined || as === 'button';
  return (
    <Tag
      {...(isNativeButton ? { type: 'button' as const } : {})}
      aria-pressed={pressed}
      data-slot='toggle'
      x-class={[
        base,
        focusRingVisible,
        surfaces[pressed ? 'pressed' : 'rest'],
        pressed && pressedForcedColors,
        sizeClass,
        className,
      ]}
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        onPressedChange(!pressed);
        onNativeClick?.(event);
      }}
      {...rest}
    />
  );
}

export type { ToggleCoreOwnProps, ToggleCoreProps };
