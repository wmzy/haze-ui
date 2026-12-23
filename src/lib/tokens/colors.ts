import type {Mode} from './palette';

import {css} from '@linaria/core';

import {PRIMITIVES, SEMANTIC_COLOR_TOKENS} from './palette';


function themeDeclarations(mode: Mode): string {
  const primitives = Object.entries(PRIMITIVES[mode])
    .flatMap(([family, steps]) => steps.map((value, index) => `--haze-${family}-${index + 1}: ${value};`))
    .join('\n');
  const semantic = SEMANTIC_COLOR_TOKENS.map((token) => `${token.name}: ${token.css[mode]};`).join('\n');
  // Native UI (scrollbars, platform popups, form controls) follows the same
  // color scheme as the token block; autoTheme swaps this inside its media query.
  return `color-scheme: ${mode};\n${primitives}\n\n${semantic}`;
}

export const lightTheme = css`
${themeDeclarations('light')}
`;

export const darkTheme = css`
${themeDeclarations('dark')}
`;

export const autoTheme = css`
${themeDeclarations('light')}

@media (prefers-color-scheme: dark) {
${themeDeclarations('dark')}
}
`;
