import type { ReactNode } from 'react';

import { Children, isValidElement } from 'react';


export type CompoundOptionNode<
  T extends string | number | readonly string[] = string | number,
> =
  | { kind: 'group'; label: ReactNode; nodes: CompoundOptionNode<T>[] }
  | { kind: 'option'; value: T; label: ReactNode; disabled: boolean };

export type CompoundOptionTypes = {
  option: (type: unknown) => boolean;
  group: (type: unknown) => boolean;
};

type CompoundLikeProps = {
  label?: ReactNode;
  children?: ReactNode;
  value?: unknown;
  disabled?: boolean;
};

export function walkCompoundOptions<
  T extends string | number | readonly string[] = string | number,
>(children: ReactNode, types: CompoundOptionTypes): CompoundOptionNode<T>[] {
  return Children.toArray(children).flatMap((child): CompoundOptionNode<T>[] => {
    if (!isValidElement<CompoundLikeProps>(child)) return [];
    if (types.group(child.type)) {
      return [
        {
          kind: 'group',
          label: child.props.label,
          nodes: walkCompoundOptions<T>(child.props.children, types),
        },
      ];
    }
    if (!types.option(child.type)) return [];
    const { value, disabled, children: label } = child.props;
    if (value === undefined) return [];
    return [{ kind: 'option', value: value as T, label, disabled: disabled === true }];
  });
}
