import type { HazeDateAdapter } from './adapter';

import { makeGregorianLikeAdapter } from './adapter';

const BE_OFFSET = 543;

export const buddhistAdapter: HazeDateAdapter = makeGregorianLikeAdapter(
  'buddhist',
  'buddhist',
  BE_OFFSET,
  { month: 5, day: 15 }
);
