import type { DensitySpaceTokenName } from './spacing';

import { css } from '@linaria/core';

import { SPACE_PX } from './spacing';


const toCompact = (px: number): string => `${Math.round(px * 0.75)}px`;

export const COMPACT_OVERRIDES: Record<DensitySpaceTokenName, string> =
  Object.fromEntries(
    Object.entries(SPACE_PX).map(([token, px]) => [
      token.replace('--haze-space-', '--haze-density-space-'),
      toCompact(px),
    ] as const)
  ) as Record<DensitySpaceTokenName, string>;

export function compactDeclarations(): string {
  return Object.entries(COMPACT_OVERRIDES)
    .map(([token, value]) => `${token}: ${value};`)
    .join('\n');
}

export const compact = css`
${compactDeclarations()}
`;
