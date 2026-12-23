import type { HazeStrings, LocaleProviderProps } from './index';

import * as localeProvider from '../components/LocaleProvider';

import * as localePacks from './index';

const packsRecord = localePacks as unknown as Record<string, unknown>;
const providerRecord =
  localeProvider as unknown as Record<string, unknown>;

const PACKS = [
  'enUS',
  'zhCN',
  'jaJP',
  'deDE',
  'frFR',
  'esES',
  'itIT',
  'ptBR',
  'ruRU',
  'koKR',
  'arSA',
  'nlNL',
  'plPL',
  'trTR',
  'viVN',
] as const;

const VALUE_EXPORTS = [
  ...PACKS,
  'createStrings',
  'defaultStrings',
  'getLocalePack',
] as const;

describe('haze-ui/locales subpath', () => {
  it('re-exports every pack and helper by reference from the LocaleProvider module', () => {
    const drifted = VALUE_EXPORTS.filter(
      (name) => packsRecord[name] !== providerRecord[name]
    );
    expect(drifted).toEqual([]);
  });

  it('enUS aliases defaultStrings (the documented pack identity)', () => {
    expect(localePacks.enUS).toBe(localePacks.defaultStrings);
  });

  it('exports exactly the pack surface — no component or hook leaks in', () => {
    expect(Object.keys(localePacks).sort()).toEqual(
      [...VALUE_EXPORTS].sort()
    );
  });

  it('exposes the HazeStrings and LocaleProviderProps types (compile-time surface)', () => {
    const strings: HazeStrings = localePacks.defaultStrings;
    const props: LocaleProviderProps = { strings, children: null };
    expect(props.strings).toBe(localePacks.enUS);
  });

  it('getLocalePack resolves every built-in tag by primary subtag', () => {
    const cases: readonly [string, string][] = [
      ['en-US', 'enUS'],
      ['zh-CN', 'zhCN'],
      ['zh-Hant', 'zhCN'],
      ['ja_JP', 'jaJP'],
      ['de-DE', 'deDE'],
      ['fr-FR', 'frFR'],
      ['es-ES', 'esES'],
      ['it-IT', 'itIT'],
      ['pt-BR', 'ptBR'],
      ['ru-RU', 'ruRU'],
      ['ko-KR', 'koKR'],
      ['ar-SA', 'arSA'],
      ['nl-NL', 'nlNL'],
      ['pl-PL', 'plPL'],
      ['tr-TR', 'trTR'],
      ['vi-VN', 'viVN'],
    ];
    for (const [tag, key] of cases) {
      expect(localePacks.getLocalePack(tag)).toBe(packsRecord[key]);
    }
  });

  it('getLocalePack returns undefined for unknown or empty tags', () => {
    expect(localePacks.getLocalePack('sv-SE')).toBeUndefined();
    expect(localePacks.getLocalePack('')).toBeUndefined();
    expect(localePacks.getLocalePack(undefined)).toBeUndefined();
  });
});
