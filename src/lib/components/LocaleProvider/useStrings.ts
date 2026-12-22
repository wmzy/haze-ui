import type { HazeStrings } from './locale';
import type { HazeStringsOverrides, LocaleContextValue } from './LocaleContext';

import { useContext } from 'react';

import { enUS } from './locale';
import { jaJP } from './ja-jp';
import { zhCN } from './zh-cn';

import { LocaleContext } from './LocaleContext';

function collectLayers(
  context: LocaleContextValue | undefined
): HazeStringsOverrides[] {
  if (!context) return [];
  const ancestors = collectLayers(context.parent);
  return context.strings ? [...ancestors, context.strings] : ancestors;
}

function resolveBuiltinStrings(locale: string | undefined): HazeStrings {
  if (locale) {
    const tag = locale.toLowerCase();
    if (tag === 'zh' || tag.startsWith('zh-') || tag.startsWith('zh_')) {
      return zhCN;
    }
    if (tag === 'ja' || tag.startsWith('ja-') || tag.startsWith('ja_')) {
      return jaJP;
    }
  }
  return enUS;
}

export function useStrings<K extends keyof HazeStrings>(
  componentKey: K
): Readonly<HazeStrings[K]> {
  const context = useContext(LocaleContext);
  const overrides = collectLayers(context)
    .map((layer) => layer[componentKey])
    .filter(
      (section): section is Partial<HazeStrings[K]> => section !== undefined
    );

  return overrides.reduce<Readonly<HazeStrings[K]>>(
    (resolved, section) => ({ ...resolved, ...section }),
    resolveBuiltinStrings(context?.locale)[componentKey]
  );
}
