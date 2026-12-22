
import { readFileSync } from 'node:fs';

import {
  tooltipBubbleDeclarations,
  tooltipBubbleForcedColors,
} from './tooltip-bubble-skin';

const source = (file: string): string =>
  readFileSync(new URL(file, import.meta.url), 'utf8');

const BUBBLE_MODULES = [
  '../components/Tooltip/Tooltip.tsx',
  '../components/Slider/SliderCore.tsx',
] as const;

describe('tooltip-bubble-skin', () => {
  it('is a zero-CSS module: the declarations strings and no css call', () => {
    expect(source('./tooltip-bubble-skin.ts')).not.toContain('@linaria/core');
  });

  it('carries the chip surface and the forced-colors restatement', () => {
    expect(tooltipBubbleDeclarations.match(/;/g)).toHaveLength(9);
    expect(tooltipBubbleDeclarations).toContain(
      'background: var(--haze-color-text);',
    );
    expect(tooltipBubbleForcedColors).toContain(
      '@media (forced-colors: active) {',
    );
    expect(tooltipBubbleForcedColors).toContain(
      'border: 1px solid CanvasText;',
    );
  });

  it.each(BUBBLE_MODULES)(
    '%s interpolates both strings, surface before forced colors, and re-declares neither',
    (file) => {
      const text = source(file);
      const surfaceAt = text.indexOf('${tooltipBubbleDeclarations}');
      const forcedColorsAt = text.indexOf('${tooltipBubbleForcedColors}');
      expect(surfaceAt).toBeGreaterThanOrEqual(0);
      expect(forcedColorsAt).toBeGreaterThan(surfaceAt);
      expect(text).not.toContain('border: 1px solid CanvasText');
      expect(text).not.toContain('background: var(--haze-color-text);');
    },
  );
});
