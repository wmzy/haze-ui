import type { HazeStrings } from './locale';

import { enUS } from './locale';
import { zhCN } from './zh-cn';
import { jaJP } from './ja-jp';
import { deDE } from './de-de';
import { frFR } from './fr-fr';
import { esES } from './es-es';
import { itIT } from './it-it';
import { ptBR } from './pt-br';
import { ruRU } from './ru-ru';
import { koKR } from './ko-kr';
import { arSA } from './ar-sa';
import { nlNL } from './nl-nl';
import { plPL } from './pl-pl';
import { trTR } from './tr-tr';
import { viVN } from './vi-vn';

const PACKS_BY_LANGUAGE: Record<string, HazeStrings> = {
  ar: arSA,
  de: deDE,
  en: enUS,
  es: esES,
  fr: frFR,
  it: itIT,
  ja: jaJP,
  ko: koKR,
  nl: nlNL,
  pl: plPL,
  pt: ptBR,
  ru: ruRU,
  tr: trTR,
  vi: viVN,
  zh: zhCN,
};

/**
 * Resolve a BCP 47 tag (e.g. `"de-DE"`, `"pt_BR"`) to one of the bundled
 * string packs by its primary language subtag. Returns `undefined` for tags
 * without a bundled pack so callers can fall back or pass a custom pack.
 *
 * Kept on the `haze-ui/locales` entry (not imported by `useStrings`) so the
 * main component bundles never pull all 15 packs.
 */
export function getLocalePack(locale: string | undefined): HazeStrings | undefined {
  if (!locale) return undefined;
  const primary = locale.trim().toLowerCase().split(/[-_]/)[0] ?? '';
  return PACKS_BY_LANGUAGE[primary];
}
