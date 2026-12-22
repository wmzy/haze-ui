import type { HazeConfig, HazeDensity } from './ConfigContext';

import { useContext } from 'react';

import { ConfigContext } from './ConfigContext';

const EMPTY_SECTION = Object.freeze({}) as Readonly<Record<string, never>>;

export function useConfigDefaults<K extends keyof HazeConfig>(
  component: K
): Readonly<NonNullable<HazeConfig[K]>> {
  const config = useContext(ConfigContext);
  return config?.defaults[component] ?? EMPTY_SECTION;
}

export function mergeClassNames<T extends object>(
  config: { readonly classNames?: T },
  classNames: T | undefined
): T | undefined {
  return config.classNames
    ? { ...config.classNames, ...classNames }
    : classNames;
}

export function useConfigDensity(): HazeDensity {
  return useContext(ConfigContext)?.density ?? 'normal';
}
