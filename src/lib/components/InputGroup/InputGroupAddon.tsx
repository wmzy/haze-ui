import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import { useInputGroup } from './InputGroupContext';

import { addon, addonSizes } from './input-group-styles';

type InputGroupAddonProps = {
  children?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
} & Omit<ComponentPropsWithoutRef<'span'>, 'children' | 'size' | 'className'>;

export default function InputGroupAddon({
  children,
  size,
  className,
  ...rest
}: InputGroupAddonProps) {
  const group = useInputGroup();
  const resolvedSize = size ?? group?.size ?? 'md';
  return (
    <span
      data-slot="addon"
      x-class={[addon, addonSizes[resolvedSize], group?.addonClass, className]}
      {...rest}
    >
      {children}
    </span>
  );
}

export type { InputGroupAddonProps };
