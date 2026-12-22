import type { ControlOrValue } from 'react-use-control';

import { createContext, useContext, useMemo } from 'react';
import { useControl } from 'react-use-control';

type MenuRadioGroupState = {
  value: string;
  select: (next: string) => void;
};

const MenuRadioGroupContext = createContext<MenuRadioGroupState | undefined>(
  undefined
);

export const MenuRadioGroupProvider = MenuRadioGroupContext.Provider;

export function useMenuRadioGroup(
  value: ControlOrValue<string> | undefined,
  onValueChange?: (value: string) => void
): MenuRadioGroupState {
  const [current, setCurrent] = useControl(value, '');
  return useMemo(
    () => ({
      value: current,
      select: (next: string) => {
        if (next === current) return;
        setCurrent(next);
        onValueChange?.(next);
      },
    }),
    [current, setCurrent, onValueChange]
  );
}

export function useMenuRadioItem(itemValue: string): {
  checked: boolean;
  select: () => void;
} {
  const ctx = useContext(MenuRadioGroupContext);
  if (!ctx) {
    throw new Error(
      'MenuRadioItem / DropdownMenuRadioItem must be used within a radio group'
    );
  }
  return { checked: ctx.value === itemValue, select: () => ctx.select(itemValue) };
}
