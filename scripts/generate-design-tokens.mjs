#!/usr/bin/env node
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

import { defaultRoot, failFor } from './cli-utils.mjs';

const distDir = path.join(defaultRoot(), 'dist');
const registryPath = path.join(distDir, 'tokens', 'registry.js');
const palettePath = path.join(distDir, 'tokens', 'palette.js');
const oklchPath = path.join(distDir, 'tokens', 'oklch.js');

const fail = failFor('generate-design-tokens');

for (const modulePath of [registryPath, palettePath, oklchPath]) {
  if (!existsSync(modulePath)) {
    fail(
      `${path.relative(process.cwd(), modulePath)} not found — run the lib build first (this script is part of the build chain and reads the built registry/palette)`
    );
  }
}

const { TOKEN_REGISTRY } = await import(pathToFileURL(registryPath).href);
const { BRAND_FAMILIES, buildBrandTheme } = await import(pathToFileURL(palettePath).href);
const { formatOklch } = await import(pathToFileURL(oklchPath).href);

const TYPE_MAP = {
  color: 'color',
  size: 'dimension',
  font: 'fontFamily',
  number: 'number',
  shadow: 'shadow',
};

function leafKey(token) {
  const stripped = token.name.replace(/^--haze-/, '');
  const categoryPrefix = `${token.category}-`;
  return stripped.startsWith(categoryPrefix)
    ? stripped.slice(categoryPrefix.length)
    : stripped;
}

function buildTree(mode, resolveColor) {
  const tree = {
    $schema: 'https://tr.designtokens.org/format/',
    haze: {},
  };
  for (const token of TOKEN_REGISTRY) {
    const $type = TYPE_MAP[token.type];
    if ($type === undefined) {
      fail(`token ${token.name} has unmapped type "${token.type}"`);
    }
    const group = tree.haze[token.category] ?? (tree.haze[token.category] = {});
    const key = leafKey(token);
    if (Object.hasOwn(group, key)) {
      fail(`leaf key collision in group "${token.category}": "${key}" (from ${token.name})`);
    }
    group[key] = {
      $type,
      $value: token.category === 'color' ? resolveColor(token) : token[mode],
      $description: token.label,
    };
  }
  return tree;
}

const outDir = path.join(distDir, 'design-tokens');
mkdirSync(outDir, { recursive: true });
for (const mode of ['light', 'dark']) {
  const file = path.join(outDir, `${mode}.json`);
  writeFileSync(file, `${JSON.stringify(buildTree(mode, (token) => token[mode]), null, 2)}\n`);
}

const brandThemes = new Map(BRAND_FAMILIES.map((family) => [family, buildBrandTheme(family)]));
for (const family of BRAND_FAMILIES) {
  const semantic = new Map(brandThemes.get(family).semanticTokens.map((token) => [token.name, token]));
  for (const mode of ['light', 'dark']) {
    const file = path.join(outDir, `${family}-${mode}.json`);
    writeFileSync(file, `${JSON.stringify(buildTree(mode, (token) => formatOklch(semantic.get(token.name).resolved[mode])), null, 2)}\n`);
  }
}
console.log(
  `generate-design-tokens: ${TOKEN_REGISTRY.length} tokens -> ${path.relative(process.cwd(), outDir)}/{light,dark}.json + ${BRAND_FAMILIES.length} brand archives ({${BRAND_FAMILIES.join(',')}}-{light,dark}.json)`
);
