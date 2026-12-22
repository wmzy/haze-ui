import type { ReactNode } from 'react';

import type { CompoundOptionNode, CompoundOptionTypes } from '../../utils/compound-options';

import { walkCompoundOptions } from '../../utils/compound-options';

import { labelMatchesQuery } from '../../utils/picker-selection';

import { reactNodeText } from '../../utils/text';

import OptionGroup from './OptionGroup';

export type SelectOptionData<T extends string | number = string> = {
  value: T;
  label: ReactNode;
  disabled?: boolean;
};

export type SelectEntryData<T extends string | number = string> =
  | { kind: 'option'; option: SelectOptionData<T> }
  | { kind: 'group'; label: string; options: SelectOptionData<T>[] };

const selectOptionTypes: CompoundOptionTypes = {
  group: (type) => type === OptionGroup || type === 'optgroup',
  option: (type) => type !== OptionGroup && type !== 'optgroup',
};

type SelectWalkNode = CompoundOptionNode<string | number | readonly string[]>;
type SelectOptionNode = Extract<SelectWalkNode, { kind: 'option' }>;

const optionData = <T extends string | number>(
  node: SelectOptionNode
): SelectOptionData<T> | undefined => {
  if (Array.isArray(node.value)) return undefined;
  return {
    value: node.value as T,
    label: node.label ?? String(node.value),
    disabled: node.disabled,
  };
};

const walkNodes = <T extends string | number>(
  nodes: SelectWalkNode[]
): SelectOptionData<T>[] =>
  nodes.flatMap((node): SelectOptionData<T>[] => {
    if (node.kind === 'group') return walkNodes<T>(node.nodes);
    const option = optionData<T>(node);
    return option ? [option] : [];
  });

const walkSelectChildren = <
  T extends string | number | readonly string[],
>(children: ReactNode) =>
  walkCompoundOptions<T>(children, selectOptionTypes);

export function extractSelectOptions<T extends string | number = string>(
  children: ReactNode
): SelectOptionData<T>[] {
  return walkNodes<T>(walkSelectChildren<string | number | readonly string[]>(children));
}

export function extractSelectEntries<T extends string | number = string>(
  children: ReactNode
): SelectEntryData<T>[] {
  return walkSelectChildren<string | number | readonly string[]>(children).flatMap(
    (node): SelectEntryData<T>[] => {
      if (node.kind === 'group') {
        const options = walkNodes<T>(node.nodes);
        if (options.length === 0) return [];
        return [
          {
            kind: 'group',
            label: typeof node.label === 'string' ? node.label : '',
            options,
          },
        ];
      }
      const option = optionData<T>(node);
      return option ? [{ kind: 'option', option }] : [];
    }
  );
}

export function flattenSelectEntries<T extends string | number = string>(
  entries: SelectEntryData<T>[]
): SelectOptionData<T>[] {
  return entries.flatMap((entry) =>
    entry.kind === 'group' ? entry.options : [entry.option]
  );
}

export function selectOptionText(label: ReactNode): string {
  return reactNodeText(label);
}

export function filterSelectEntries<T extends string | number = string>(
  entries: SelectEntryData<T>[],
  query: string
): SelectEntryData<T>[] {
  if (query.trim() === '') return entries;
  return entries.flatMap((entry): SelectEntryData<T>[] => {
    if (entry.kind === 'option') {
      return labelMatchesQuery(selectOptionText(entry.option.label), query)
        ? [entry]
        : [];
    }
    const options = entry.options.filter((option) =>
      labelMatchesQuery(selectOptionText(option.label), query)
    );
    return options.length > 0 ? [{ kind: 'group', label: entry.label, options }] : [];
  });
}
