import type { Dispatch, RefObject, SetStateAction } from 'react';

import { useCallback, useEffect } from 'react';

import { darkTheme, lightTheme } from '@/lib/tokens';

import { useLocalStorage } from './useLocalStorage';
import { useMediaQuery } from './useMediaQuery';


type ColorMode = 'light' | 'dark' | 'system';

type UseDarkModeOptions = {
  storageKey?: string;
  target?: RefObject<HTMLElement | null> | HTMLElement;
  defaultMode?: ColorMode;
};

type UseDarkModeResult = [
  isDark: boolean,
  setIsDark: Dispatch<SetStateAction<boolean>>,
  mode: ColorMode,
  setMode: Dispatch<SetStateAction<ColorMode>>,
];

const DEFAULT_STORAGE_KEY = 'haze-ui-color-mode';
const PREFERS_DARK_QUERY = '(prefers-color-scheme: dark)';

const isColorMode = (value: unknown): value is ColorMode =>
  value === 'light' || value === 'dark' || value === 'system';

function resolveTarget(
  target: RefObject<HTMLElement | null> | HTMLElement | undefined
): HTMLElement | null {
  if (typeof document === 'undefined') return null;
  if (target === undefined) return document.documentElement;
  if (typeof target === 'object' && 'current' in target) return target.current;
  return target;
}

export function useDarkMode(options?: UseDarkModeOptions): UseDarkModeResult {
  const { storageKey = DEFAULT_STORAGE_KEY, target, defaultMode = 'system' } =
    options ?? {};

  const [storedMode, setMode] = useLocalStorage<ColorMode>(
    storageKey,
    undefined,
    defaultMode
  );
  const mode: ColorMode = isColorMode(storedMode) ? storedMode : defaultMode;

  const systemDark = useMediaQuery(PREFERS_DARK_QUERY);
  const isDark = mode === 'dark' || (mode === 'system' && systemDark);

  const setIsDark = useCallback<Dispatch<SetStateAction<boolean>>>(
    (value) => {
      const next = typeof value === 'function' ? value(isDark) : value;
      setMode(next ? 'dark' : 'light');
    },
    [isDark, setMode]
  );

  useEffect(() => {
    const element = resolveTarget(target);
    if (element === null) return;
    element.classList.toggle(lightTheme, !isDark);
    element.classList.toggle(darkTheme, isDark);
  }, [isDark, target]);

  return [isDark, setIsDark, mode, setMode];
}

export type { ColorMode, UseDarkModeOptions, UseDarkModeResult };
