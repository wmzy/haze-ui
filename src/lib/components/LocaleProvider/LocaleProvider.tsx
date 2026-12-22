import type { ReactNode } from 'react';

import type { HazeStringsOverrides } from './LocaleContext';

import { useContext, useMemo } from 'react';

import { localeDirection } from '../../utils/direction';

import { LocaleContext } from './LocaleContext';

type LocaleProviderProps = {
  locale?: string;
  direction?: 'ltr' | 'rtl';
  strings?: HazeStringsOverrides;
  children: ReactNode;
};

export default function LocaleProvider({
  locale,
  direction,
  strings,
  children,
}: LocaleProviderProps) {
  const parent = useContext(LocaleContext);

  const resolvedLocale = locale ?? parent?.locale;
  const value = useMemo(
    () => ({
      locale: resolvedLocale,
      direction:
        direction ?? parent?.direction ?? localeDirection(resolvedLocale),
      strings,
      parent,
    }),
    [resolvedLocale, direction, parent, strings]
  );

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export type { LocaleProviderProps };
