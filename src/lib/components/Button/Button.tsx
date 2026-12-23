import type { ComponentPropsWithRef, ElementType, ReactNode } from 'react';

import { useBusyPressable } from '../../hooks/useBusyPressable';
import { useResolvedButtonSize } from '../../utils/button-size';
import { focusRingVisible } from '../../utils/focus-ring';
import Spinner from '../Spinner/Spinner';

import {
  base,
  label as labelClass,
  link as linkClass,
  loading,
  sizes,
  squareSizes,
  variants,
} from './styles';

type ButtonOwnProps = {
  variant?: 'solid' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  square?: boolean;
  loading?: boolean | { icon?: ReactNode; text?: ReactNode };
  /** Native button type. Defaults to `button`; use `submit` inside React 19 form actions. */
  type?: 'button' | 'submit' | 'reset';
};

type ButtonProps<T extends ElementType = 'button'> = ButtonOwnProps & {
  as?: T;
} & Omit<ComponentPropsWithRef<T>, keyof ButtonOwnProps | 'as' | 'type'>;

export default function Button<T extends ElementType = 'button'>({
  variant = 'solid',
  size: sizeProp,
  square = false,
  loading: loadingProp = false,
  type = 'button',
  as,
  className,
  children,
  disabled: disabledProp,
  ...rest
}: ButtonProps<T>) {
  const size = useResolvedButtonSize(sizeProp);
  const sizeClass = square ? squareSizes[size] : sizes[size];

  const busy = Boolean(loadingProp);
  const busyProps = useBusyPressable(busy, disabledProp);
  const busyIcon =
    typeof loadingProp === 'object' ? loadingProp.icon : undefined;
  const busyText =
    typeof loadingProp === 'object' ? loadingProp.text : undefined;

  const Tag = (as ?? 'button');
  const isNativeButton = as === undefined || as === 'button';

  return (
    <Tag
      {...(isNativeButton
        ? { type, disabled: busyProps.disabled }
        : { 'aria-disabled': busyProps.disabled || undefined })}
      data-slot={isNativeButton ? 'button' : 'button-link'}
      data-loading={busy || undefined}
      aria-busy={busyProps['aria-busy']}
      x-class={[
        base,
        focusRingVisible,
        variants[variant],
        sizeClass,
        !isNativeButton && linkClass,
        busy && loading,
        className,
      ]}
      {...rest}
    >
      {busy ? (
        <>
          <span data-slot='label' x-class={[labelClass]}>
            {busyText !== undefined ? busyText : children}
          </span>
          <span data-slot='indicator' aria-hidden>
            {busyIcon ?? <Spinner size='sm' />}
          </span>
        </>
      ) : (
        children
      )}
    </Tag>
  );
}

export type { ButtonOwnProps, ButtonProps };
