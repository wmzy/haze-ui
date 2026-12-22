
import type {Oklch as CuloriOklch} from 'culori';
import type {Oklch} from './oklch';

import {oklch as toOklch, wcagContrast as culoriContrast} from 'culori';
import {expect} from 'vitest';

import {deltaE, formatOklch, oklchToHex, parseHex, parseOklch, wcagContrast} from './oklch';

const HEX_CORPUS: readonly string[] = [
  '#ffffff', '#f7f8fa', '#eef0f4', '#e0e0e0', '#8a8a8a', '#4a4a4a', '#1a1a1a',
  '#0066ff', '#2563eb', '#16a34a', '#f59e0b', '#dc2626',
  '#121212', '#1e1e1e', '#2a2a2a', '#333333', '#707070', '#b0b0b0', '#e8e8e8',
  '#3b82f6', '#4d94ff', '#22c55e', '#fbbf24', '#ef4444',
  '#0052cc', '#003d99', '#e6f0ff', '#6aa6ff', '#80b3ff', '#1a2e4a',
  '#15803d',
  '#000000', '#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff',
  '#808080', '#fed7aa', '#7c2d12', '#052e16', '#1e3a8a', '#fde68a',
  '#abc', '#9cf', '#0066ff80',
];

function culoriParsed(hex: string): CuloriOklch {
  const parsed: CuloriOklch | undefined = toOklch(hex) ?? undefined;
  if (parsed === undefined) {
    throw new Error(`culori failed to parse ${hex}`);
  }
  return parsed;
}

function asOurOklch(color: CuloriOklch): Oklch {
  const h = color.h;
  return {l: color.l, c: color.c, h: h !== undefined && Number.isFinite(h) ? h : 0};
}

describe('parseHex vs culori oklch()', () => {
  it.each(HEX_CORPUS)('parseHex(%s) matches culori within ΔE 0.01', (hex) => {
    const ours = parseHex(hex);
    const theirs = asOurOklch(culoriParsed(hex));
    expect(
      deltaE(ours, theirs),
      `${hex}: ours ${formatOklch(ours)} vs culori ${formatOklch(theirs)}`,
    ).toBeLessThan(0.01);
  });
});

describe('oklchToHex round-trip', () => {
  it.each(HEX_CORPUS)('%s survives a hex → oklch → hex cycle', (hex) => {
    const original = parseHex(hex);
    const once = oklchToHex(original);
    expect(
      deltaE(parseHex(once), original),
      `${hex} → ${once}: ΔE ${deltaE(parseHex(once), original).toFixed(4)} ≥ 0.15`,
    ).toBeLessThan(0.15);
    const twice = oklchToHex(parseHex(once));
    expect(twice, `${once} → ${twice}`).toBe(once);
  });
});

describe('wcagContrast vs culori wcagContrast()', () => {
  const PAIRS: readonly (readonly [string, string])[] = [
    ['#ffffff', '#ffffff'],
    ['#000000', '#ffffff'],
    ['#000000', '#000000'],
    ['#0066ff', '#ffffff'],
    ['#0066ff', '#121212'],
    ['#f59e0b', '#ffffff'],
    ['#15803d', '#eef0f4'],
    ['#dc2626', '#1a1a1a'],
    ['#8a8a8a', '#ffffff'],
    ['#4d94ff', '#121212'],
    ['#e6f0ff', '#0052cc'],
  ];

  it.each(PAIRS)('wcagContrast(%s, %s) matches culori within 0.01', (foreground, background) => {
    const ours = wcagContrast(parseHex(foreground), parseHex(background));
    const theirs = culoriContrast(culoriParsed(foreground), culoriParsed(background));
    expect(
      Math.abs(ours - theirs),
      `ours ${ours.toFixed(4)} vs culori ${theirs.toFixed(4)}`,
    ).toBeLessThan(0.01);
  });
});

describe('formatOklch ∘ parseOklch idempotence', () => {
  const INPUTS: readonly string[] = [
    'oklch(0.585 0.199 262)',
    'oklch(62% 0.2 260 / 0.4)',
    'oklch(72.4% 0.12 155)',
    'oklch(0.7 0.1 30deg)',
  ];

  it.each(INPUTS)('%s formats to a stable canonical form', (input) => {
    const once = formatOklch(parseOklch(input));
    const twice = formatOklch(parseOklch(once));
    expect(twice, `${once} → ${twice}`).toBe(once);
  });

  it('normalizes percent lightness, deg hue and alpha to canonical decimals', () => {
    expect(formatOklch(parseOklch('oklch(62% 0.2 260 / 0.4)'))).toBe('oklch(0.620 0.200 260.0 / 0.400)');
    expect(formatOklch(parseOklch('oklch(0.7 0.1 30deg)'))).toBe('oklch(0.700 0.100 30.0)');
  });
});
