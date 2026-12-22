import { vi } from 'vitest';

export type NumberFormatConstructions = Parameters<
  Intl.NumberFormatConstructor
>[];

export function countNumberFormatConstructions(): NumberFormatConstructions {
  const RealNumberFormat = Intl.NumberFormat;
  const constructions: NumberFormatConstructions = [];
  vi.spyOn(Intl, 'NumberFormat').mockImplementation(
    function counting(locales?: Intl.LocalesArgument, options?: Intl.NumberFormatOptions) {
      constructions.push([locales, options]);
      return new RealNumberFormat(locales, options);
    }
  );
  return constructions;
}
