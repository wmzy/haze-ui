import { css } from '@linaria/core';

export const TEXT_SIZE_PX = {
  '--haze-text-xs': 12,
  '--haze-text-sm': 14,
  '--haze-text-base': 16,
  '--haze-text-lg': 18,
  '--haze-text-xl': 20,
  '--haze-text-2xl': 24,
  '--haze-text-3xl': 30,
} as const;

export function textSizeDeclarations(): string {
  return Object.entries(TEXT_SIZE_PX)
    .map(([token, px]) => `  ${token}: ${px}px;`)
    .join('\n');
}

export const typography = css`
  --haze-font-sans:
    -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue',
    Arial, sans-serif;
  --haze-font-mono:
    'SF Mono', SFMono-Regular, ui-monospace, 'DejaVu Sans Mono', Menlo,
    Consolas, monospace;

${textSizeDeclarations()}

  --haze-leading-tight: 1.25;
  --haze-leading-normal: 1.5;
  --haze-leading-relaxed: 1.75;

  --haze-weight-normal: 400;
  --haze-weight-medium: 500;
  --haze-weight-semibold: 600;
  --haze-weight-bold: 700;
`;
