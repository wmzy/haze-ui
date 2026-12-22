import type { ComponentPropsWithRef, ElementType } from 'react';
import type { ControlOrValue } from 'react-use-control';

import type { ToggleCoreProps } from './ToggleCore';

import { useControl } from 'react-use-control';

import ToggleCore from './ToggleCore';

type ToggleOwnProps = {
  pressed?: ControlOrValue<boolean>;
  size?: 'sm' | 'md' | 'lg';
  square?: boolean;
};

type ToggleProps<T extends ElementType = 'button'> = ToggleOwnProps & {
  as?: T;
} & Omit<ComponentPropsWithRef<T>, keyof ToggleOwnProps | 'as' | 'type' | 'aria-pressed'>;

export default function Toggle<T extends ElementType = 'button'>({
  pressed: pressedControl,
  size,
  square,
  as,
  className,
  onClick,
  ...rest
}: ToggleProps<T>) {
  const [pressed, setPressed] = useControl(pressedControl, false);

  return (
    <ToggleCore
      {...(rest as unknown as ToggleCoreProps<T>)}
      as={as}
      pressed={pressed}
      onPressedChange={setPressed}
      onNativeClick={onClick}
      size={size}
      square={square}
      className={className}
    />
  );
}

export type { ToggleOwnProps, ToggleProps };
