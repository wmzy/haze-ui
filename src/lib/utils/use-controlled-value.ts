import type { ControlOrValue } from 'react-use-control';

import { useControl } from 'react-use-control';

export function useControlledValue<T>(
  control: ControlOrValue<T> | undefined,
  defaultValue: T,
  onChange?: (value: T) => void
): [T, (next: T) => void] {
  const [value, setValue] = useControl(control, defaultValue);
  const commit = (next: T) => {
    setValue(next);
    onChange?.(next);
  };
  return [value, commit];
}
