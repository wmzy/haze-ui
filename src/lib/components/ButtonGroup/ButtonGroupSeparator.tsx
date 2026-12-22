import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import { useButtonGroup } from './ButtonGroupContext';

import {
  separatorBase,
  separatorIcon,
  separatorIconInverse,
  separatorInverse,
  separatorRule,
  separatorRuleHorizontal,
} from './button-group-styles';

type ButtonGroupSeparatorProps = {
  children?: ReactNode;
  className?: string;
} & Omit<ComponentPropsWithoutRef<'span'>, 'children' | 'className'>;

export default function ButtonGroupSeparator({
  children,
  className,
  ...rest
}: ButtonGroupSeparatorProps) {
  const group = useButtonGroup();
  const solid = group?.variant === 'solid';
  const verticalBar = group?.orientation === 'vertical';
  return (
    <span
      data-slot="separator"
      role="separator"
      aria-orientation={verticalBar ? 'horizontal' : 'vertical'}
      x-class={[
        separatorBase,
        children
          ? separatorIcon
          : verticalBar
            ? separatorRuleHorizontal
            : separatorRule,
        solid && (children ? separatorIconInverse : separatorInverse),
        group?.separatorClass,
        className,
      ]}
      {...rest}
    >
      {children}
    </span>
  );
}

export type { ButtonGroupSeparatorProps };
