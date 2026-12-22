import type { CivilDateParts, HazeDateAdapter } from './adapter';

import { getDaysInMonth as monthLength } from '../utils/date-math';

import { assertCivilDate, makeGregorianLikeAdapter } from './adapter';

const base = makeGregorianLikeAdapter('gregory', 'gregory');

export const gregoryAdapter: HazeDateAdapter = {
  ...base,

  toGregorian(parts: CivilDateParts) {
    assertCivilDate(parts, parts, monthLength, 'a gregorian');
    return new Date(parts.year, parts.month, parts.day);
  },

  monthNames(locale, style) {
    return base.monthNames(locale ?? 'default', style);
  },
};
