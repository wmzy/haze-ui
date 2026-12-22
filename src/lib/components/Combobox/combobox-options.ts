import type { ReactNode } from 'react';

import type { CompoundOptionNode, CompoundOptionTypes } from '../../utils/compound-options';

import { walkCompoundOptions } from '../../utils/compound-options';

import ComboboxGroup from './ComboboxGroup';
import ComboboxOption from './ComboboxOption';

export type ComboboxOptionData<T extends string | number = string> = {
  value: T;
  label: string;
  disabled?: boolean;
  group?: string;
};

const comboboxOptionTypes: CompoundOptionTypes = {
  group: (type) => type === ComboboxGroup,
  option: (type) => type === ComboboxOption,
};

const collectOptions = <T extends string | number = string>(
  nodes: CompoundOptionNode[],
  group: string | undefined
): ComboboxOptionData<T>[] =>
  nodes.flatMap((node): ComboboxOptionData<T>[] => {
    if (node.kind === 'group') {
      return collectOptions<T>(
        node.nodes,
        typeof node.label === 'string' ? node.label : group
      );
    }
    return [
      {
        value: node.value as T,
        label:
          typeof node.label === 'string' || typeof node.label === 'number'
            ? String(node.label)
            : String(node.value),
        disabled: node.disabled,
        group,
      },
    ];
  });

export function extractComboboxOptions<T extends string | number = string>(
  children: ReactNode
): ComboboxOptionData<T>[] {
  return collectOptions<T>(walkCompoundOptions(children, comboboxOptionTypes), undefined);
}
