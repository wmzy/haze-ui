
import type {Oklch} from './oklch';

import {clampChroma, formatOklch, parseHex, parseOklch} from './oklch';

export type Mode = 'light' | 'dark';
export type Family = 'gray' | 'blue' | 'green' | 'amber' | 'red';

type BrandFamily = 'violet' | 'teal' | 'cyan' | 'orange' | 'rose';

export type PrimitiveScales = Record<Mode, Record<Family, readonly string[]>>;

export type SemanticColorToken = {
  name: string;
  label: string;
  css: Record<Mode, string>;
  resolved: Record<Mode, Oklch>;
};

type ModeParams = {
  hover: number;
  active: number;
  borderHover: number;
  subtleL: number;
  subtleC: number;
};

const DERIVED_PARAMS: Record<Mode, ModeParams> = {
  light: {hover: -0.045, active: -0.09, borderHover: -0.09, subtleL: 0.945, subtleC: 0.2},
  dark: {hover: 0.05, active: 0.09, borderHover: 0.08, subtleL: 0.26, subtleC: 0.35},
};

const FOCUS_RING_ALPHA = 0.4;

const SCRIM_ALPHA = 0.4;
const SCRIM_STRONG_ALPHA = 0.72;

const TEXT_MUTED_ADJUST: Record<Mode, number> = {light: -0.008, dark: 0.014};

type ScaleSeed = Readonly<Record<number, string>>;

const SEEDS: Record<Mode, Record<Family, ScaleSeed>> = {
  light: {
    gray: {1: '#ffffff', 2: '#f7f8fa', 3: '#eef0f4', 4: '#e0e0e0', 9: '#8a8a8a', 11: '#4a4a4a', 12: '#1a1a1a'},
    blue: {9: '#0066ff', 10: '#2563eb'},
    green: {9: '#15803d'},
    amber: {9: '#f59e0b'},
    red: {9: '#dc2626'},
  },
  dark: {
    gray: {1: '#121212', 2: '#1e1e1e', 3: '#2a2a2a', 4: '#333333', 9: '#707070', 11: '#b0b0b0', 12: '#e8e8e8'},
    blue: {8: '#3b82f6', 9: '#4d94ff'},
    green: {8: '#22c55e'},
    amber: {8: '#fbbf24'},
    red: {8: '#ef4444'},
  },
};

const BRAND_SEEDS: Record<BrandFamily, Record<Mode, ScaleSeed>> = {
  violet: {light: {9: '#7c3aed', 10: '#6d28d9'}, dark: {8: '#9b76fa', 9: '#a78bfa'}},
  teal: {light: {9: '#0f766e', 10: '#134e4a'}, dark: {8: '#14b8a6', 9: '#2dd4bf'}},
  cyan: {light: {9: '#0e7490', 10: '#155e75'}, dark: {8: '#06b6d4', 9: '#22d3ee'}},
  orange: {light: {9: '#c2410c', 10: '#9a3412'}, dark: {8: '#f97316', 9: '#fb923c'}},
  rose: {light: {9: '#dd1645', 10: '#be123c'}, dark: {8: '#f43f5e', 9: '#fb7185'}},
};

const CHROMATIC_ENDPOINTS: Record<Mode, {l1: number; l12: number; c1: number; c12: number}> = {
  light: {l1: 0.982, l12: 0.16, c1: 0.018, c12: 0.045},
  dark: {l1: 0.155, l12: 0.982, c1: 0.03, c12: 0.012},
};

type Point = {x: number; y: number};

function interpolateAt(points: readonly Point[], x: number): number {
  const first = points[0]!;
  if (x <= first.x) return first.y;
  for (let i = 1; i < points.length; i++) {
    const point = points[i]!;
    if (x <= point.x) {
      const previous = points[i - 1]!;
      const t = (x - previous.x) / (point.x - previous.x);
      return previous.y + t * (point.y - previous.y);
    }
  }
  return points[points.length - 1]!.y;
}

function seedAnchors(seed: ScaleSeed, mode: Mode, gray: boolean): readonly {step: number; color: Oklch}[] {
  return Object.entries(seed)
    .map(([step, hex]) => {
      const parsed = parseHex(hex);
      const isTextMutedStep = gray && Number(step) === 9;
      const l = isTextMutedStep ? parsed.l + TEXT_MUTED_ADJUST[mode] : parsed.l;
      return {step: Number(step), color: gray ? {l, c: 0, h: 0} : parsed};
    })
    .sort((a, b) => a.step - b.step);
}

function formatSteps(luminancePoints: readonly Point[], chromaAt: (step: number) => number, hueAt: (step: number) => number): readonly string[] {
  const steps: string[] = [];
  for (let step = 1; step <= 12; step++) {
    steps.push(formatOklch(clampChroma({l: interpolateAt(luminancePoints, step), c: chromaAt(step), h: hueAt(step)})));
  }
  return steps;
}

function buildGrayScale(seed: ScaleSeed, mode: Mode): readonly string[] {
  const anchors = seedAnchors(seed, mode, true);
  return formatSteps(anchors.map((a) => ({x: a.step, y: a.color.l})), () => 0, () => 0);
}

function buildChromaticScale(seed: ScaleSeed, mode: Mode): readonly string[] {
  return chromaticScaleFromAnchors(seedAnchors(seed, mode, false), mode);
}

function chromaticScaleFromAnchors(anchors: readonly {step: number; color: Oklch}[], mode: Mode): readonly string[] {
  const endpoints = CHROMATIC_ENDPOINTS[mode];
  const luminancePoints = [{x: 1, y: endpoints.l1}, ...anchors.map((a) => ({x: a.step, y: a.color.l})), {x: 12, y: endpoints.l12}];
  const chromaPoints = [{x: 1, y: endpoints.c1}, ...anchors.map((a) => ({x: a.step, y: a.color.c})), {x: 12, y: endpoints.c12}];
  const huePoints = [
    {x: 1, y: anchors[0]!.color.h},
    ...anchors.map((a) => ({x: a.step, y: a.color.h})),
    {x: 12, y: anchors[anchors.length - 1]!.color.h},
  ];
  return formatSteps(
    luminancePoints,
    (step) => interpolateAt(chromaPoints, step),
    (step) => interpolateAt(huePoints, step),
  );
}

const PRIMITIVES: PrimitiveScales = {
  light: {
    gray: buildGrayScale(SEEDS.light.gray, 'light'),
    blue: buildChromaticScale(SEEDS.light.blue, 'light'),
    green: buildChromaticScale(SEEDS.light.green, 'light'),
    amber: buildChromaticScale(SEEDS.light.amber, 'light'),
    red: buildChromaticScale(SEEDS.light.red, 'light'),
  },
  dark: {
    gray: buildGrayScale(SEEDS.dark.gray, 'dark'),
    blue: buildChromaticScale(SEEDS.dark.blue, 'dark'),
    green: buildChromaticScale(SEEDS.dark.green, 'dark'),
    amber: buildChromaticScale(SEEDS.dark.amber, 'dark'),
    red: buildChromaticScale(SEEDS.dark.red, 'dark'),
  },
};

type ThemeScales = Readonly<Record<Mode, Readonly<Record<string, readonly string[]>>>>;

function stepAt(scales: ThemeScales, mode: Mode, family: string, step: number): string {
  const value = scales[mode][family]?.[step - 1];
  if (value === undefined) {
    throw new Error(`Missing primitive ${family}-${step} in ${mode} mode`);
  }
  return value;
}

type ThemeContext = {
  scales: ThemeScales;
  statusFamily: Readonly<Record<StatusKey, string>>;
};

const DEFAULT_STATUS_FAMILY: Readonly<Record<StatusKey, string>> = {primary: 'blue', success: 'green', warning: 'amber', danger: 'red', info: 'blue'};

const STATUS_STEP: Record<Mode, Record<StatusKey, number>> = {
  light: {primary: 9, success: 9, warning: 9, danger: 9, info: 10},
  dark: {primary: 9, success: 8, warning: 8, danger: 8, info: 8},
};

const NEUTRAL_STEP: Record<NeutralKey, number> = {
  bg: 1,
  'bg-subtle': 2,
  'bg-muted': 3,
  text: 12,
  'text-secondary': 11,
  'text-muted': 9,
  border: 4,
};

type StatusKey = 'primary' | 'success' | 'warning' | 'danger' | 'info';
type NeutralKey = 'bg' | 'bg-subtle' | 'bg-muted' | 'text' | 'text-secondary' | 'text-muted' | 'border';
type DerivedKind = 'hover' | 'active' | 'subtle' | 'border-hover' | 'focus-ring';

const primitiveVar = (family: string, step: number): string => `var(--haze-${family}-${step})`;

const lightnessCalc = (delta: number): string => `calc(l ${delta < 0 ? '-' : '+'} ${Math.abs(delta)})`;

function derivedCss(mode: Mode, baseVar: string, kind: DerivedKind): string {
  const params = DERIVED_PARAMS[mode];
  switch (kind) {
    case 'hover':
      return `oklch(from ${baseVar} ${lightnessCalc(params.hover)} c h)`;
    case 'active':
      return `oklch(from ${baseVar} ${lightnessCalc(params.active)} c h)`;
    case 'subtle':
      return `oklch(from ${baseVar} ${params.subtleL} calc(c * ${params.subtleC}) h)`;
    case 'border-hover':
      return `oklch(from ${baseVar} ${lightnessCalc(params.borderHover)} c h)`;
    case 'focus-ring':
      return `oklch(from ${baseVar} l c h / ${FOCUS_RING_ALPHA})`;
  }
}

function derivedResolved(mode: Mode, base: Oklch, kind: DerivedKind): Oklch {
  const params = DERIVED_PARAMS[mode];
  switch (kind) {
    case 'hover':
      return clampChroma({l: base.l + params.hover, c: base.c, h: base.h});
    case 'active':
      return clampChroma({l: base.l + params.active, c: base.c, h: base.h});
    case 'subtle':
      return clampChroma({l: params.subtleL, c: base.c * params.subtleC, h: base.h});
    case 'border-hover':
      return clampChroma({l: base.l + params.borderHover, c: base.c, h: base.h});
    case 'focus-ring':
      return {l: base.l, c: base.c, h: base.h, alpha: FOCUS_RING_ALPHA};
  }
}

function aliasToken(ctx: ThemeContext, name: string, label: string, family: string, step: Record<Mode, number>): SemanticColorToken {
  return {
    name,
    label,
    css: {light: primitiveVar(family, step.light), dark: primitiveVar(family, step.dark)},
    resolved: {
      light: parseOklch(stepAt(ctx.scales, 'light', family, step.light)),
      dark: parseOklch(stepAt(ctx.scales, 'dark', family, step.dark)),
    },
  };
}

function derivedToken(name: string, label: string, baseName: string, base: Record<Mode, Oklch>, kind: DerivedKind): SemanticColorToken {
  const baseVar = `var(${baseName})`;
  return {
    name,
    label,
    css: {light: derivedCss('light', baseVar, kind), dark: derivedCss('dark', baseVar, kind)},
    resolved: {light: derivedResolved('light', base.light, kind), dark: derivedResolved('dark', base.dark, kind)},
  };
}

function statusGroup(ctx: ThemeContext, key: StatusKey): readonly SemanticColorToken[] {
  const base = aliasToken(ctx, `--haze-color-${key}`, key[0]!.toUpperCase() + key.slice(1), ctx.statusFamily[key], {
    light: STATUS_STEP.light[key],
    dark: STATUS_STEP.dark[key],
  });
  return [
    base,
    derivedToken(`${base.name}-hover`, `${base.label} Hover`, base.name, base.resolved, 'hover'),
    derivedToken(`${base.name}-active`, `${base.label} Active`, base.name, base.resolved, 'active'),
    derivedToken(`${base.name}-subtle`, `${base.label} Subtle`, base.name, base.resolved, 'subtle'),
  ];
}

function neutralToken(ctx: ThemeContext, key: NeutralKey, label: string): SemanticColorToken {
  return aliasToken(ctx, `--haze-color-${key}`, label, 'gray', {light: NEUTRAL_STEP[key], dark: NEUTRAL_STEP[key]});
}

const textInverseToken = (ctx: ThemeContext): SemanticColorToken => ({
  name: '--haze-color-text-inverse',
  label: 'Text Inverse',
  css: {light: 'oklch(1 0 0)', dark: stepAt(ctx.scales, 'light', 'gray', 12)},
  resolved: {light: {l: 1, c: 0, h: 0}, dark: parseOklch(stepAt(ctx.scales, 'light', 'gray', 12))},
});

const scrimToken = (name: string, label: string, alpha: number): SemanticColorToken => ({
  name,
  label,
  css: {light: `oklch(0 0 0 / ${alpha})`, dark: `oklch(0 0 0 / ${alpha})`},
  resolved: {light: {l: 0, c: 0, h: 0, alpha}, dark: {l: 0, c: 0, h: 0, alpha}},
});

function buildSemanticTokens(ctx: ThemeContext): readonly SemanticColorToken[] {
  const primaryTokens = statusGroup(ctx, 'primary');
  const primaryBase = primaryTokens[0]!;
  const borderToken = neutralToken(ctx, 'border', 'Border');
  return [
    ...primaryTokens,
    neutralToken(ctx, 'bg', 'Background'),
    neutralToken(ctx, 'bg-subtle', 'Background Subtle'),
    neutralToken(ctx, 'bg-muted', 'Background Muted'),
    neutralToken(ctx, 'text', 'Text'),
    neutralToken(ctx, 'text-secondary', 'Text Secondary'),
    neutralToken(ctx, 'text-muted', 'Text Muted'),
    textInverseToken(ctx),
    borderToken,
    derivedToken('--haze-color-border-hover', 'Border Hover', borderToken.name, borderToken.resolved, 'border-hover'),
    ...statusGroup(ctx, 'success'),
    ...statusGroup(ctx, 'warning'),
    ...statusGroup(ctx, 'danger'),
    ...statusGroup(ctx, 'info'),
    derivedToken('--haze-color-focus-ring', 'Focus Ring', primaryBase.name, primaryBase.resolved, 'focus-ring'),
    scrimToken('--haze-color-scrim', 'Scrim', SCRIM_ALPHA),
    scrimToken('--haze-color-scrim-strong', 'Scrim Strong', SCRIM_STRONG_ALPHA),
  ];
}

const SEMANTIC_COLOR_TOKENS: readonly SemanticColorToken[] = buildSemanticTokens({
  scales: PRIMITIVES,
  statusFamily: DEFAULT_STATUS_FAMILY,
});

const BRAND_FAMILIES: readonly BrandFamily[] = ['violet', 'teal', 'cyan', 'orange', 'rose'];

type BrandThemeDef = {
  family: BrandFamily;
  primitives: ThemeScales;
  semanticTokens: readonly SemanticColorToken[];
  declarations: Record<Mode, string>;
};

function brandScales(family: BrandFamily): ThemeScales {
  const withBrand = (mode: Mode): Record<string, readonly string[]> =>
    Object.fromEntries<readonly string[]>([
      ['gray', PRIMITIVES[mode].gray],
      [family, buildChromaticScale(BRAND_SEEDS[family][mode], mode)],
      ['green', PRIMITIVES[mode].green],
      ['amber', PRIMITIVES[mode].amber],
      ['red', PRIMITIVES[mode].red],
    ]);
  return {light: withBrand('light'), dark: withBrand('dark')};
}

function buildBrandTheme(family: BrandFamily): BrandThemeDef {
  const primitives = brandScales(family);
  const semanticTokens = buildSemanticTokens({
    scales: primitives,
    statusFamily: {...DEFAULT_STATUS_FAMILY, primary: family, info: family},
  });
  return {
    family,
    primitives,
    semanticTokens,
    declarations: {
      light: themeDeclarations('light', primitives, semanticTokens),
      dark: themeDeclarations('dark', primitives, semanticTokens),
    },
  };
}

function themeDeclarations(mode: Mode, scales: ThemeScales, semanticTokens: readonly SemanticColorToken[]): string {
  const primitives = Object.entries(scales[mode])
    .flatMap(([family, steps]) => steps.map((value, index) => `--haze-${family}-${index + 1}: ${value};`))
    .join('\n');
  const semantic = semanticTokens.map((token) => `${token.name}: ${token.css[mode]};`).join('\n');
  // Tell the browser which native UI scheme this block belongs to so
  // scrollbars, platform popups and native controls follow the theme too.
  return `color-scheme: ${mode};\n${primitives}\n\n${semantic}`;
}

function brandDeclarations(family: BrandFamily, mode: Mode): string {
  return buildBrandTheme(family).declarations[mode];
}

const NEUTRAL_FAMILIES: ReadonlySet<string> = new Set(['gray', 'green', 'amber', 'red']);

const FAMILY_NAME_RE = /^[a-z][a-z0-9-]*$/;

const DERIVED_SEED_OFFSETS = {infoStep: -0.07, darkPrimary: 0.2} as const;

export type BrandSeedOverrides = {
  light?: ScaleSeed;
  dark?: ScaleSeed;
};

export type CreateBrandThemeOptions = {
  name: string;
  light: string;
  dark?: string;
  overrides?: BrandSeedOverrides;
};

export type BrandThemeCss = {name: string; light: string; dark: string};

const clampLightness = (l: number): number => Math.min(1, Math.max(0, l));

const shiftLightness = (color: Oklch, delta: number): Oklch =>
  clampChroma({l: clampLightness(color.l + delta), c: color.c, h: color.h});

function mergeAnchors(base: readonly {step: number; color: Oklch}[], seed: ScaleSeed | undefined): readonly {step: number; color: Oklch}[] {
  const byStep = new Map(base.map((anchor) => [anchor.step, anchor.color]));
  for (const [step, hex] of Object.entries(seed ?? {})) {
    if (Number(step) < 1 || Number(step) > 12) {
      throw new Error(`Seed anchor step ${step} is outside the 1–12 scale`);
    }
    byStep.set(Number(step), parseHex(hex));
  }
  return [...byStep.entries()].map(([step, color]) => ({step, color})).sort((a, b) => a.step - b.step);
}

function createBrandTheme({name, light, dark, overrides}: CreateBrandThemeOptions): BrandThemeCss {
  if (!FAMILY_NAME_RE.test(name)) {
    throw new Error(`Invalid brand name "${name}" — use a lowercase kebab identifier (letters, digits, hyphens)`);
  }
  if (NEUTRAL_FAMILIES.has(name)) {
    throw new Error(`Brand name "${name}" collides with a fixed neutral family (gray/green/amber/red)`);
  }
  const lightPrimary = parseHex(light);
  const darkPrimary = dark === undefined ? shiftLightness(lightPrimary, DERIVED_SEED_OFFSETS.darkPrimary) : parseHex(dark);
  const anchors = {
    light: mergeAnchors(
      [
        {step: 9, color: lightPrimary},
        {step: 10, color: shiftLightness(lightPrimary, DERIVED_SEED_OFFSETS.infoStep)},
      ],
      overrides?.light,
    ),
    dark: mergeAnchors(
      [
        {step: 9, color: darkPrimary},
        {step: 8, color: shiftLightness(darkPrimary, DERIVED_SEED_OFFSETS.infoStep)},
      ],
      overrides?.dark,
    ),
  };
  const withBrand = (mode: Mode): Record<string, readonly string[]> =>
    Object.fromEntries<readonly string[]>([
      ['gray', PRIMITIVES[mode].gray],
      [name, chromaticScaleFromAnchors(anchors[mode], mode)],
      ['green', PRIMITIVES[mode].green],
      ['amber', PRIMITIVES[mode].amber],
      ['red', PRIMITIVES[mode].red],
    ]);
  const scales: ThemeScales = {light: withBrand('light'), dark: withBrand('dark')};
  const semanticTokens = buildSemanticTokens({
    scales,
    statusFamily: {...DEFAULT_STATUS_FAMILY, primary: name, info: name},
  });
  return {
    name,
    light: themeDeclarations('light', scales, semanticTokens),
    dark: themeDeclarations('dark', scales, semanticTokens),
  };
}

export {PRIMITIVES, SEMANTIC_COLOR_TOKENS, BRAND_FAMILIES, BRAND_SEEDS, buildBrandTheme, brandDeclarations, themeDeclarations, createBrandTheme};
export type {ThemeScales, ScaleSeed};
