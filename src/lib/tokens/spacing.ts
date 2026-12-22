import { css } from '@linaria/core';

import { zIndexDeclarations } from './z-index';


const SPACE_STEPS = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16] as const;

type SpaceStep = (typeof SPACE_STEPS)[number];
type SpaceTokenName = `--haze-space-${SpaceStep}`;
export type DensitySpaceTokenName = `--haze-density-space-${SpaceStep}`;

export const SPACE_PX: Record<SpaceTokenName, number> = {
  '--haze-space-1': 4,
  '--haze-space-2': 8,
  '--haze-space-3': 12,
  '--haze-space-4': 16,
  '--haze-space-5': 20,
  '--haze-space-6': 24,
  '--haze-space-8': 32,
  '--haze-space-10': 40,
  '--haze-space-12': 48,
  '--haze-space-16': 64,
};

export const SPACING_DEFAULTS: Record<SpaceTokenName, string> =
  Object.fromEntries(
    Object.entries(SPACE_PX).map(([token, px]) => [token, `${px}px`])
  ) as Record<SpaceTokenName, string>;

export function spacingDeclarations(): string {
  return SPACE_STEPS.map((step) => {
    const token: SpaceTokenName = `--haze-space-${step}`;
    return `${token}: var(--haze-density-space-${step}, ${SPACING_DEFAULTS[token]});`;
  }).join('\n');
}

export const spacing = css`
  --haze-space-0: 0;
${spacingDeclarations()}

  --haze-radius-none: 0;
  --haze-radius-sm: 4px;
  --haze-radius-md: 6px;
  --haze-radius-lg: 8px;
  --haze-radius-xl: 12px;
  --haze-radius-2xl: 16px;
  --haze-radius-full: 9999px;

  --haze-shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);
  --haze-shadow-md: 0 4px 6px rgba(0, 0, 0, 0.07);
  --haze-shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.1);
  --haze-shadow-xl: 0 20px 25px rgba(0, 0, 0, 0.1);

${zIndexDeclarations()}
`;
