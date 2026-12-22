import type { HazeDateAdapter } from './adapter';

import { makeGregorianLikeAdapter } from './adapter';

const ERA_SAMPLE_MONTH = 5;
const ERA_SAMPLE_DAY = 1;

export const japaneseAdapter: HazeDateAdapter = makeGregorianLikeAdapter(
  'japanese',
  'japanese',
  0,
  { month: ERA_SAMPLE_MONTH, day: ERA_SAMPLE_DAY }
);
