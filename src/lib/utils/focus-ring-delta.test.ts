
import { readFileSync } from 'node:fs';

import {
  focusRingDeclarations,
  focusRingForcedColors,
} from './focus-ring-delta';

const source = (file: string): string =>
  readFileSync(new URL(file, import.meta.url), 'utf8');

const RING_ARM_MODULES = [
  './focus-ring.ts',
  './quiet-button-skin.ts',
  './preset-list-skin.ts',
  './timeline-skin.ts',
  './picker-trigger.tsx',
  './field-skin.ts',
  '../components/ColorPicker/color-picker-styles.ts',
] as const;

const FALLBACK_ARM_MODULES = [
  './field-skin.ts',
  './segmented-field.tsx',
  '../components/TimePicker/time-picker-styles.ts',
  '../components/Tour/Tour.tsx',
] as const;

const RING = 'box-shadow: 0 0 0 3px var(--haze-color-focus-ring)';

const templateUpTo = (text: string, marker: string): string => {
  const at = text.indexOf(marker);
  return at < 0 ? '' : text.slice(text.lastIndexOf('css`', at), at);
};

describe('focus-ring-delta', () => {
  it('is a zero-CSS module: the declarations strings and no css call', () => {
    expect(source('./focus-ring-delta.ts')).not.toContain('@linaria/core');
  });

  it('carries the ring, and builds on the standalone forced-colors fallback', () => {
    expect(focusRingDeclarations).toContain(RING);
    expect(focusRingForcedColors).not.toContain(RING);
    expect(focusRingForcedColors).not.toMatch(/box-shadow:/);
    expect(focusRingForcedColors).toMatch(
      /@media \(forced-colors: active\) {\s*outline: 2px solid Highlight;/,
    );
    expect(focusRingDeclarations.endsWith(focusRingForcedColors)).toBe(true);
  });

  it.each(RING_ARM_MODULES)(
    '%s interpolates the declarations and hand-copies no ring',
    (file) => {
      const text = source(file);
      expect(text).toContain('${focusRingDeclarations}');
      const literalRings = text.split(RING).length - 1;
      expect(literalRings).toBe(file === './field-skin.ts' ? 2 : 0);
    },
  );

  it('keeps both literal rings of field-skin under a forced-colors fallback', () => {
    const text = source('./field-skin.ts');
    expect(templateUpTo(text, '${focusRingForcedColors}')).toContain(RING);
    expect(text).toMatch(
      /@media \(forced-colors: active\) {\s*border-color: CanvasText;\s*&:focus {\s*outline: 2px solid Highlight;/,
    );
  });

  it.each(FALLBACK_ARM_MODULES)(
    '%s interpolates the fallback after the ring its own template paints',
    (file) => {
      const arm = templateUpTo(source(file), '${focusRingForcedColors}');
      expect(arm).not.toBe('');
      expect(arm).toContain('0 0 0 3px var(--haze-color-focus-ring)');
    },
  );
});
