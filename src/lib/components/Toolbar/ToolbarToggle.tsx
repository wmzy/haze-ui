import type { ComponentPropsWithRef, ElementType, MouseEvent } from 'react';
import type { ControlOrValue } from 'react-use-control';

import { useControl } from 'react-use-control';

import ToolbarButton from './ToolbarButton';

type ToolbarToggleOwnProps = {
  pressed?: ControlOrValue<boolean>;
  variant?: 'solid' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  square?: boolean;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
};

type ToolbarToggleProps<T extends ElementType = 'button'> = ToolbarToggleOwnProps & {
  as?: T;
} & Omit<ComponentPropsWithRef<T>, keyof ToolbarToggleOwnProps | 'as' | 'type' | 'aria-pressed'>;

export default function ToolbarToggle<T extends ElementType = 'button'>({
  pressed: pressedControl,
  variant = 'ghost',
  size = 'md',
  square = false,
  as,
  className,
  onClick,
  ...rest
}: ToolbarToggleProps<T>) {
  const [pressed, setPressed] = useControl(pressedControl, false);
  const toggleProps = {
    'data-slot': 'toolbar-toggle',
    'aria-pressed': pressed,
    onClick: (event: MouseEvent<HTMLElement>) => {
      setPressed(!pressed);
      onClick?.(event);
    },
  } as ComponentPropsWithRef<T>;
  return (
    <ToolbarButton<T>
      as={as}
      variant={variant}
      size={size}
      square={square}
      className={className}
      {...toggleProps}
      {...rest}
    />
  );
}

export type { ToolbarToggleOwnProps, ToolbarToggleProps };
