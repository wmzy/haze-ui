import type { Dispatch, SetStateAction } from 'react';
import type { ControlOrValue } from 'react-use-control';

import { useStorageState } from './useStorageState';

export function useLocalStorage<T>(
  key: string,
  control?: ControlOrValue<T>,
  initial?: T | (() => T)
): [T, Dispatch<SetStateAction<T>>] {
  return useStorageState('local', key, control, initial);
}
