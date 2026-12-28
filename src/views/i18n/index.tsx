/* eslint-disable react-refresh/only-export-components */

import type { ReactNode } from 'react';
import type { RichText } from './en';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { de } from './de';
import { en } from './en';
import { fr } from './fr';
import { ja } from './ja';
import { zh } from './zh';

export type SiteLocale = 'en' | 'zh' | 'ja' | 'de' | 'fr';

export const SITE_LOCALES = [
  'en',
  'zh',
  'ja',
  'de',
  'fr',
] as const satisfies readonly SiteLocale[];

export function isSiteLocale(value: unknown): value is SiteLocale {
  return (
    typeof value === 'string' &&
    (SITE_LOCALES as readonly string[]).includes(value)
  );
}

export const LOCALE_STORAGE_KEY = 'haze-docs-lang';

export type SiteLocaleValue = {
  locale: SiteLocale;
  setLocale: (locale: SiteLocale) => void;
  t: typeof en;
};

const DICTS: Partial<Record<SiteLocale, Record<string, unknown>>> = {
  zh,
  ja,
  de,
  fr,
};

const HTML_LANG: Record<SiteLocale, string> = {
  en: 'en',
  zh: 'zh-CN',
  ja: 'ja',
  de: 'de',
  fr: 'fr',
};

const BROWSER_PREFIXES: readonly (readonly [string, SiteLocale])[] = [
  ['zh', 'zh'],
  ['ja', 'ja'],
  ['de', 'de'],
  ['fr', 'fr'],
];

export function resolveInitialLocale(): SiteLocale {
  try {
    const stored = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (isSiteLocale(stored)) return stored;
  } catch {
  }
  if (typeof navigator !== 'undefined') {
    const language = navigator.language.toLowerCase();
    for (const [prefix, locale] of BROWSER_PREFIXES) {
      if (language.startsWith(prefix)) return locale;
    }
  }
  return 'en';
}

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export function mergeStrings<T>(base: T, override: Record<string, unknown>): T {
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [key, value] of Object.entries(override)) {
    if (value === undefined) continue;
    const baseValue = out[key];
    if (isPlainObject(value) && isPlainObject(baseValue)) {
      out[key] = mergeStrings(baseValue, value);
    } else {
      out[key] = value;
    }
  }
  return out as T;
}

const SiteLocaleContext = createContext<SiteLocaleValue | null>(null);

export function SiteLocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<SiteLocale>(resolveInitialLocale);

  const setLocale = useCallback((next: SiteLocale) => {
    setLocaleState(next);
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = HTML_LANG[locale];
  }, [locale]);

  const t = useMemo(() => {
    const dict = DICTS[locale];
    return dict ? mergeStrings(en, dict) : en;
  }, [locale]);

  const value = useMemo<SiteLocaleValue>(
    () => ({ locale, setLocale, t }),
    [locale, setLocale, t]
  );

  return (
    <SiteLocaleContext.Provider value={value}>
      {children}
    </SiteLocaleContext.Provider>
  );
}

const fallbackValue: SiteLocaleValue = {
  locale: 'en',
  setLocale: () => undefined,
  t: en,
};

export function useSiteLocale(): SiteLocaleValue {
  return useContext(SiteLocaleContext) ?? fallbackValue;
}

export function fill(
  template: string,
  values: Record<string, string | number>
): string {
  return template.replace(/\{(\w+)\}/g, (token, key: string) => {
    const value = values[key];
    return value === undefined ? token : String(value);
  });
}

export function Rich({
  text,
  codeClass,
  values,
}: {
  text: RichText;
  codeClass?: string;
  /** `{key}` placeholders inside string and code segments — see `fill`. */
  values?: Record<string, string | number>;
}) {
  const resolve = (segment: string) =>
    values ? fill(segment, values) : segment;
  return (
    <>
      {text.map((seg, i) => {
        if (typeof seg === 'string') return resolve(seg);
        if ('code' in seg) {
          return (
            <code key={i} className={codeClass}>
              {resolve(seg.code)}
            </code>
          );
        }
        if ('strong' in seg) return <strong key={i}>{seg.strong}</strong>;
        if ('em' in seg) return <em key={i}>{seg.em}</em>;
        return (
          <a key={i} href={seg.href} target='_blank' rel='noreferrer'>
            {seg.link}
          </a>
        );
      })}
    </>
  );
}
