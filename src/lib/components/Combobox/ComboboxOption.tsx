import type { ReactNode, Ref } from 'react';

import {
  pickerOptionActive,
  pickerOptionRow,
  pickerOptionRowComfortable,
  pickerOptionSelected,
} from '../../utils/picker-trigger';

type ComboboxOptionProps<T extends string | number = string> = {
  value: T;
  highlighted?: boolean;
  selected?: boolean;
  disabled?: boolean;
  id?: string;
  ref?: Ref<HTMLDivElement>;
  setSize?: number;
  posInSet?: number;
  onSelect?: (value: T) => void;
  className?: string;
  children: ReactNode;
};

export default function ComboboxOption<T extends string | number = string>({
  value,
  highlighted = false,
  selected = false,
  disabled = false,
  id,
  ref,
  setSize,
  posInSet,
  onSelect,
  className,
  children,
}: ComboboxOptionProps<T>) {
  return (
    <div
      ref={ref}
      data-slot='option'
      role='option'
      id={id}
      aria-selected={selected || highlighted}
      aria-disabled={disabled || undefined}
      data-disabled={disabled || undefined}
      aria-setsize={setSize}
      aria-posinset={posInSet}
      x-class={[
        pickerOptionRow,
        pickerOptionRowComfortable,
        highlighted && pickerOptionActive,
        selected && pickerOptionSelected,
        className,
      ]}
      onClick={() => {
        if (!disabled) onSelect?.(value);
      }}
    >
      {children}
    </div>
  );
}

export type { ComboboxOptionProps };
