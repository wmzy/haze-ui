
import {css} from '@linaria/core';

import {brandDeclarations} from './palette';

export type BrandTheme = {light: string; dark: string};

const violetLight = css`
${brandDeclarations('violet', 'light')}
`;
const violetDark = css`
${brandDeclarations('violet', 'dark')}
`;

const tealLight = css`
${brandDeclarations('teal', 'light')}
`;
const tealDark = css`
${brandDeclarations('teal', 'dark')}
`;

const cyanLight = css`
${brandDeclarations('cyan', 'light')}
`;
const cyanDark = css`
${brandDeclarations('cyan', 'dark')}
`;

const orangeLight = css`
${brandDeclarations('orange', 'light')}
`;
const orangeDark = css`
${brandDeclarations('orange', 'dark')}
`;

const roseLight = css`
${brandDeclarations('rose', 'light')}
`;
const roseDark = css`
${brandDeclarations('rose', 'dark')}
`;

export const violetTheme: BrandTheme = {light: violetLight, dark: violetDark};
export const tealTheme: BrandTheme = {light: tealLight, dark: tealDark};
export const cyanTheme: BrandTheme = {light: cyanLight, dark: cyanDark};
export const orangeTheme: BrandTheme = {light: orangeLight, dark: orangeDark};
export const roseTheme: BrandTheme = {light: roseLight, dark: roseDark};
