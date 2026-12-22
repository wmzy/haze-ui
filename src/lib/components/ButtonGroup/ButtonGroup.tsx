import type { ComponentPropsWithoutRef, ReactElement, ReactNode, Ref } from 'react';

import { Children, cloneElement, isValidElement } from 'react';

import { ButtonGroupProvider } from './ButtonGroupContext';
import ButtonGroupSeparator from './ButtonGroupSeparator';

import { group } from './button-group-styles';

type ButtonGroupClassNames = {
  root?: string;
  separator?: string;
};

type ButtonGroupOwnProps = {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'solid' | 'outline' | 'ghost';
  orientation?: 'horizontal' | 'vertical';
  disabled?: boolean;
  classNames?: ButtonGroupClassNames;
};

type ButtonGroupProps = ButtonGroupOwnProps & {
  children: ReactNode;
  className?: string;
  ref?: Ref<HTMLDivElement>;
} & Omit<
  ComponentPropsWithoutRef<'div'>,
  keyof ButtonGroupOwnProps | 'className' | 'children'
>;

function applyGroupSkin(
  nodes: ReactNode,
  skin: {
    size: 'sm' | 'md' | 'lg';
    variant: 'solid' | 'outline' | 'ghost';
    disabled: boolean;
  },
): ReactNode {
  return Children.map(nodes, (node) => {
    if (!isValidElement(node) || node.type === ButtonGroupSeparator) {
      return node;
    }
    const own = node.props as Partial<{
      size: 'sm' | 'md' | 'lg';
      variant: 'solid' | 'outline' | 'ghost';
      disabled: boolean;
    }>;
    if (
      own.size !== undefined &&
      own.variant !== undefined &&
      !(skin.disabled && own.disabled === undefined)
    ) {
      return node;
    }
    const injected: Record<string, unknown> = {};
    if (own.size === undefined) injected.size = skin.size;
    if (own.variant === undefined) injected.variant = skin.variant;
    if (skin.disabled && own.disabled === undefined) injected.disabled = true;
    return cloneElement(node as ReactElement<Record<string, unknown>>, injected);
  });
}

export default function ButtonGroup({
  size = 'md',
  variant = 'solid',
  orientation = 'horizontal',
  disabled = false,
  classNames,
  className,
  children,
  ref,
  ...rest
}: ButtonGroupProps) {
  const groupValue = {
    size,
    variant,
    disabled,
    orientation,
    separatorClass: classNames?.separator,
  };
  return (
    <ButtonGroupProvider value={groupValue}>
      <div
        ref={ref}
        data-slot="button-group"
        data-orientation={orientation}
        role="group"
        x-class={[group, className, classNames?.root]}
        {...rest}
      >
        {applyGroupSkin(children, { size, variant, disabled })}
      </div>
    </ButtonGroupProvider>
  );
}

export type { ButtonGroupClassNames, ButtonGroupProps };
