import type { DensitySpaceTokenName } from './spacing';

import { css } from '@linaria/core';

import { SPACE_PX } from './spacing';
import { TEXT_SIZE_PX } from './typography';


const toRem = (px: number): string => `${px / 16}rem`;

export const REM_SPACE_OVERRIDES: Record<DensitySpaceTokenName, string> =
  Object.fromEntries(
    Object.entries(SPACE_PX).map(([token, px]) => [
      token.replace('--haze-space-', '--haze-density-space-'),
      toRem(px),
    ] as const)
  ) as Record<DensitySpaceTokenName, string>;

export const REM_TEXT_SIZES = Object.fromEntries(
  Object.entries(TEXT_SIZE_PX).map(([token, px]) => [token, toRem(px)] as const)
) as Record<keyof typeof TEXT_SIZE_PX, string>;

export const REM_RADII = {
  '--haze-radius-none': '0',
  '--haze-radius-sm': '0.25rem',
  '--haze-radius-md': '0.375rem',
  '--haze-radius-lg': '0.5rem',
  '--haze-radius-xl': '0.75rem',
  '--haze-radius-2xl': '1rem',
  '--haze-radius-full': '624.9375rem',
} as const;

export function remDeclarations(): string {
  return [
    ...Object.entries(REM_SPACE_OVERRIDES),
    ...Object.entries(REM_TEXT_SIZES),
    ...Object.entries(REM_RADII),
  ]
    .map(([token, value]) => `${token}: ${value};`)
    .join('\n');
}

export const remScale = css`
${remDeclarations()}
`;
