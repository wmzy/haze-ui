import { useContext } from 'react';

import { LocaleContext } from '../components/LocaleProvider/LocaleContext';

export type Direction = 'ltr' | 'rtl';

const RTL_LANGUAGES = new Set([
  'ar',
  'ckb',
  'dv',
  'fa',
  'he',
  'iw',
  'ku',
  'ps',
  'sd',
  'ug',
  'ur',
  'yi',
]);

export function localeDirection(locale: string | undefined): Direction | undefined {
  if (!locale) return undefined;
  const language = locale.split(/[-_]/)[0]!.toLowerCase();
  return RTL_LANGUAGES.has(language) ? 'rtl' : 'ltr';
}

export function getDirection(el: Element | null): Direction {
  const carrier = el?.closest('[dir]');
  if (!carrier) return 'ltr';
  const attr = carrier.getAttribute('dir')?.toLowerCase();
  if (attr === 'rtl' || attr === 'ltr') return attr;
  if (typeof getComputedStyle === 'function') {
    return getComputedStyle(carrier).direction === 'rtl' ? 'rtl' : 'ltr';
  }
  return 'ltr';
}

type ArrowKey = 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown';

const ARROWS_HORIZONTAL_LTR = { next: 'ArrowRight', prev: 'ArrowLeft' } as const;
const ARROWS_HORIZONTAL_RTL = { next: 'ArrowLeft', prev: 'ArrowRight' } as const;
const ARROWS_VERTICAL = { next: 'ArrowDown', prev: 'ArrowUp' } as const;

export function inlineAxisKeys(
  orientation: 'horizontal' | 'vertical',
  dir: Direction | 'auto'
): { next: ArrowKey; prev: ArrowKey } {
  if (orientation === 'vertical') return ARROWS_VERTICAL;
  const rtl =
    dir === 'auto'
      ? typeof document !== 'undefined' &&
        getDirection(document.documentElement) === 'rtl'
      : dir === 'rtl';
  return rtl ? ARROWS_HORIZONTAL_RTL : ARROWS_HORIZONTAL_LTR;
}

export function useDirection(): Direction {
  const context = useContext(LocaleContext);
  return (
    context?.direction ??
    (typeof document === 'undefined'
      ? 'ltr'
      : getDirection(document.documentElement))
  );
}
