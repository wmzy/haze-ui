import type { HazeStrings } from './locale';

type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K];
};

function createStrings(
  base: HazeStrings,
  overrides: DeepPartial<HazeStrings>
): HazeStrings {
  const merged = {} as Record<
    keyof HazeStrings,
    HazeStrings[keyof HazeStrings]
  >;
  for (const section of Object.keys(base) as (keyof HazeStrings)[]) {
    merged[section] = mergeSection(base[section], overrides[section]);
  }
  return merged as HazeStrings;
}

function mergeSection<T extends Record<string, string>>(
  baseSection: T,
  overrideSection: DeepPartial<T> | undefined
): T {
  return { ...baseSection, ...overrideSection };
}

export { createStrings };
export type { DeepPartial };
