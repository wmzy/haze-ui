import type { ReactNode } from 'react';

import { presetList, presetRow } from './preset-list-skin';

type PresetRowsProps<T> = {
  items: T[];
  keyOf: (item: T, index: number) => string;
  labelOf: (item: T) => ReactNode;
  onPick: (item: T, index: number) => void;
};

export function PresetRows<T>({ items, keyOf, labelOf, onPick }: PresetRowsProps<T>) {
  return (
    <div data-slot='presets' x-class={[presetList]}>
      {items.map((item, index) => (
        <button
          key={keyOf(item, index)}
          data-slot='preset'
          type='button'
          x-class={[presetRow]}
          onClick={() => onPick(item, index)}
        >
          {labelOf(item)}
        </button>
      ))}
    </div>
  );
}
