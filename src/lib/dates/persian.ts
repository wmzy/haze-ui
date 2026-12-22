import type { CivilDateParts, HazeDateAdapter } from './adapter';

import {
  DAY_MS,
  defineDayNumberAdapter,
  normalizeParts,
  UNIX_EPOCH_JDN,
} from './adapter';

const BREAKS: readonly number[] = [
  -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060,
  2097, 2192, 2262, 2324, 2394, 2456, 3178,
];

const div = (a: number, b: number): number => Math.trunc(a / b);
const mod = (a: number, b: number): number => a - Math.trunc(a / b) * b;

function jalCal(jy: number): { gy: number; march: number; leap: number } {
  const first = BREAKS[0] ?? -61;
  const last = BREAKS[BREAKS.length - 1] ?? 3178;
  if (jy < first || jy >= last) {
    throw new RangeError(`Not a persian year: ${jy}`);
  }
  const gy = jy + 621;
  let leapJ = -14;
  let jp = first;
  let jump = 0;
  for (const candidate of BREAKS) {
    if (candidate === first) continue;
    jump = candidate - jp;
    if (jy < candidate) break;
    leapJ += div(jump, 33) * 8 + div(mod(jump, 33), 4);
    jp = candidate;
  }
  let n = jy - jp;
  leapJ += div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
  if (mod(jump, 33) === 4 && jump - n === 4) leapJ += 1;
  const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
  const march = 20 + leapJ - leapG;
  if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33;
  let leap = mod(mod(n + 1, 33) - 1, 4);
  if (leap === -1) leap = 4;
  return { gy, march, leap };
}

function gregorianToJdn(gy: number, gm: number, gd: number): number {
  let d =
    div((gy + div(gm - 8, 6) + 100100) * 1461, 4) +
    div(153 * mod(gm + 9, 12) + 2, 5) +
    gd -
    34840408;
  d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
  return d;
}

function jdnToGregorian(jdn: number): {
  year: number;
  month: number;
  day: number;
} {
  let j = 4 * jdn + 139361631;
  j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
  const i = div(mod(j, 1461), 4) * 5 + 308;
  const day = div(mod(i, 153), 5) + 1;
  const month = mod(div(i, 153), 12) + 1;
  const year = div(j, 1461) - 100100 + div(8 - month, 6);
  return { year, month, day };
}

function jalaliToJdn(jy: number, jm: number, jd: number): number {
  const { gy, march } = jalCal(jy);
  return gregorianToJdn(gy, 3, march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1;
}

function jdnToJalali(jdn: number): CivilDateParts {
  const gy = jdnToGregorian(jdn).year;
  let jy = gy - 621;
  const { march, leap } = jalCal(jy);
  const jdn1f = gregorianToJdn(gy, 3, march);
  let k = jdn - jdn1f;
  if (k >= 0) {
    if (k <= 185) {
      return { year: jy, month: div(k, 31), day: mod(k, 31) + 1 };
    }
    k -= 186;
  } else {
    jy -= 1;
    k += 179;
    if (leap === 1) k += 1;
  }
  return { year: jy, month: 6 + div(k, 30), day: mod(k, 30) + 1 };
}

function monthLength(jy: number, month: number): number {
  if (month < 6) return 31;
  if (month < 11) return 30;
  return jalaliToJdn(jy + 1, 1, 1) - jalaliToJdn(jy, 12, 1);
}

function toDayNumber(year: number, month: number, day: number): number {
  return jalaliToJdn(year, month + 1, day) - UNIX_EPOCH_JDN;
}

function fromDayNumber(dayNumber: number): CivilDateParts {
  return jdnToJalali(dayNumber + UNIX_EPOCH_JDN);
}

const PROBE_YEAR = 1404;

const MONTH_ANCHORS: readonly number[] = Array.from(
  { length: 12 },
  (_, month) => toDayNumber(PROBE_YEAR, month, 15) * DAY_MS
);

export const persianAdapter: HazeDateAdapter = defineDayNumberAdapter({
  identifier: 'persian',
  label: 'a persian',
  normalizeMonth: normalizeParts,
  monthLength,
  toDayNumber,
  fromDayNumber,
  probeAnchors: MONTH_ANCHORS,
});
