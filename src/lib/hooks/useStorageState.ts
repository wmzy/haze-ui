import type { Dispatch, SetStateAction } from 'react';
import type { ControlOrValue } from 'react-use-control';

import { useEffect } from 'react';
import { isControl, useControl } from 'react-use-control';


type StoredValue<T> = { present: boolean; value: T | undefined };

type StorageKind = 'local' | 'session';

function getStorageArea(kind: StorageKind): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return kind === 'local' ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

function readStored<T>(kind: StorageKind, key: string): StoredValue<T> {
  const area = getStorageArea(kind);
  if (area === null) return { present: false, value: undefined };
  let raw: string | null;
  try {
    raw = area.getItem(key);
  } catch {
    return { present: false, value: undefined };
  }
  if (raw === null) return { present: false, value: undefined };
  try {
    return { present: true, value: JSON.parse(raw) as T };
  } catch {
    return { present: false, value: undefined };
  }
}

function useStorageState<T>(
  kind: StorageKind,
  key: string,
  control: ControlOrValue<T> | undefined,
  initial: T | (() => T) | undefined
): [T, Dispatch<SetStateAction<T>>] {
  const controlled = isControl(control);

  const plainInitial: T | undefined = controlled ? undefined : control;

  const resolveInitial = (): T => {
    const stored = readStored<T>(kind, key);
    if (stored.present) return stored.value as T;
    if (plainInitial !== undefined) return plainInitial;
    if (initial === undefined) return undefined as T;
    return typeof initial === 'function' ? (initial as () => T)() : (initial);
  };

  const [value, setValue] = useControl(controlled ? control : undefined, resolveInitial);

  useEffect(() => {
    if (controlled) return;
    if (value === undefined) return;
    const area = getStorageArea(kind);
    if (area === null) return;
    try {
      area.setItem(key, JSON.stringify(value));
    } catch {
    }
  }, [controlled, kind, key, value]);

  useEffect(() => {
    if (controlled) return;
    if (typeof window === 'undefined') return;
    const onStorage = (event: StorageEvent): void => {
      if (event.key !== key) return;
      const area = getStorageArea(kind);
      if (area !== null && event.storageArea !== null && event.storageArea !== area) return;
      if (event.newValue === null) return;
      try {
        setValue(JSON.parse(event.newValue) as T);
      } catch {
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [controlled, kind, key, setValue]);

  return [value, setValue];
}

export { useStorageState };
export type { StorageKind };
