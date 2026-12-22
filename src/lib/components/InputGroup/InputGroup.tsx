import type { ComponentPropsWithoutRef, ReactElement, ReactNode, Ref } from 'react';

import { Children, cloneElement, isValidElement } from 'react';

import { InputGroupProvider } from './InputGroupContext';
import InputGroupAddon from './InputGroupAddon';

import { group } from './input-group-styles';

type InputGroupClassNames = {
  root?: string;
  addon?: string;
};

type InputGroupOwnProps = {
  size?: 'sm' | 'md' | 'lg';
  classNames?: InputGroupClassNames;
};

type InputGroupProps = InputGroupOwnProps & {
  children: ReactNode;
  className?: string;
  ref?: Ref<HTMLDivElement>;
} & Omit<
  ComponentPropsWithoutRef<'div'>,
  keyof InputGroupOwnProps | 'className' | 'children'
>;

function applyGroupSize(
  nodes: ReactNode,
  size: 'sm' | 'md' | 'lg',
): ReactNode {
  return Children.map(nodes, (node) => {
    if (!isValidElement(node) || node.type === InputGroupAddon) return node;
    const own = node.props as Partial<{ size: 'sm' | 'md' | 'lg' }>;
    if (own.size !== undefined) return node;
    return cloneElement(node as ReactElement<Record<string, unknown>>, { size });
  });
}

export default function InputGroup({
  size = 'md',
  classNames,
  className,
  children,
  ref,
  ...rest
}: InputGroupProps) {
  const groupValue = { size, addonClass: classNames?.addon };
  return (
    <InputGroupProvider value={groupValue}>
      <div
        ref={ref}
        data-slot="input-group"
        x-class={[group, className, classNames?.root]}
        {...rest}
      >
        {applyGroupSize(children, size)}
      </div>
    </InputGroupProvider>
  );
}

export type { InputGroupClassNames, InputGroupProps };
