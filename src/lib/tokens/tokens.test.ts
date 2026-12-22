
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { COMPACT_OVERRIDES, compactDeclarations } from './density';
import { SPACING_DEFAULTS, spacingDeclarations } from './spacing';
import { textSizeDeclarations } from './typography';

const SPACE_TOKENS = Object.keys(SPACING_DEFAULTS);

const densityTokenFor = (token: string): string =>
  token.replace('--haze-space-', '--haze-density-space-');

const px = (value: string): number => Number.parseFloat(value);

describe('SPACING_DEFAULTS', () => {
  it('covers exactly the ten overridable space steps', () => {
    expect([...SPACE_TOKENS].sort()).toEqual([
      '--haze-space-1',
      '--haze-space-10',
      '--haze-space-12',
      '--haze-space-16',
      '--haze-space-2',
      '--haze-space-3',
      '--haze-space-4',
      '--haze-space-5',
      '--haze-space-6',
      '--haze-space-8',
    ]);
  });

  it('declares pixel values only', () => {
    for (const value of Object.values(SPACING_DEFAULTS)) {
      expect(value).toMatch(/^\d+(\.\d+)?px$/);
    }
  });
});

describe('COMPACT_OVERRIDES', () => {
  it('aligns one-to-one with SPACING_DEFAULTS under the density name', () => {
    const expected = SPACE_TOKENS.map(densityTokenFor).sort();
    expect(Object.keys(COMPACT_OVERRIDES).sort()).toEqual(expected);
  });

  it('scales every step to ~75% of the default (±1px rounding)', () => {
    for (const [token, value] of Object.entries(SPACING_DEFAULTS)) {
      const densityToken = densityTokenFor(token) as keyof typeof COMPACT_OVERRIDES;
      const compactValue = COMPACT_OVERRIDES[densityToken];
      expect(compactValue).toBeDefined();
      expect(Math.abs(px(compactValue) - px(value) * 0.75)).toBeLessThanOrEqual(1);
    }
  });

  it('compacts rather than expands every step', () => {
    for (const [token, value] of Object.entries(SPACING_DEFAULTS)) {
      const densityToken = densityTokenFor(token) as keyof typeof COMPACT_OVERRIDES;
      expect(px(COMPACT_OVERRIDES[densityToken])).toBeLessThan(px(value));
    }
  });
});

describe('spacingDeclarations (indirect addressing)', () => {
  it('wraps every default value in its density fallback reference', () => {
    const declarations = spacingDeclarations();
    for (const [token, value] of Object.entries(SPACING_DEFAULTS)) {
      expect(declarations).toContain(
        `${token}: var(${densityTokenFor(token)}, ${value});`
      );
    }
  });

  it('emits exactly one declaration per space step', () => {
    expect(spacingDeclarations().split('\n')).toHaveLength(SPACE_TOKENS.length);
  });
});

describe('spacing.ts source (css template wiring)', () => {
  const source = readFileSync(
    path.join(path.dirname(fileURLToPath(import.meta.url)), 'spacing.ts'),
    'utf8'
  );

  it('interpolates spacingDeclarations() inside the spacing css template', () => {
    expect(source).toMatch(
      /export const spacing = css`[^`]*\$\{spacingDeclarations\(\)\}/
    );
  });

  it('declares no direct (non-zero) space values outside SPACING_DEFAULTS', () => {
    expect(source).not.toMatch(/--haze-space-\d+:\s*[1-9][\d.]*px/);
  });
});

describe('compactDeclarations (density overrides)', () => {
  it('emits exactly one declaration per compact override', () => {
    expect(compactDeclarations().split('\n')).toHaveLength(
      Object.keys(COMPACT_OVERRIDES).length
    );
  });
});

describe('density.ts source (css template wiring)', () => {
  const source = readFileSync(
    path.join(path.dirname(fileURLToPath(import.meta.url)), 'density.ts'),
    'utf8'
  );

  it('interpolates compactDeclarations() inside the compact css template', () => {
    expect(source).toMatch(
      /export const compact = css`[^`]*\$\{compactDeclarations\(\)\}/
    );
  });
});

describe('typography.ts source (css template wiring)', () => {
  const source = readFileSync(
    path.join(path.dirname(fileURLToPath(import.meta.url)), 'typography.ts'),
    'utf8'
  );

  it('interpolates textSizeDeclarations() inside the typography css template', () => {
    expect(source).toMatch(
      /export const typography = css`[^`]*\$\{textSizeDeclarations\(\)\}/
    );
  });

  it('emits one indented `--haze-text-N: <n>px;` line per size step', () => {
    const declarations = textSizeDeclarations().split('\n');
    expect(declarations).toHaveLength(7);
    for (const declaration of declarations) {
      expect(declaration).toMatch(/^ {2}--haze-text-[a-z0-9]+: \d+px;$/);
    }
  });
});
