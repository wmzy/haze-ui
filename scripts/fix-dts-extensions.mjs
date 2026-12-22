
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { defaultRoot, failFor } from './cli-utils.mjs';

const fail = failFor('fix-dts-extensions');
const typesDir = join(defaultRoot(), 'dist', 'types');

if (!existsSync(typesDir)) {
  fail(`${typesDir} 不存在——先跑完整 build`);
}

const files = [];
(function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith('.d.ts')) files.push(full);
  }
})(typesDir);

const SPECIFIER = /(\bfrom\s*|\bimport\(\s*)(['"])(\.\.?\/[^'"]+)\2/g;
const SKIP = /\.(?:[cm]?[jt]sx?|json|css)$/;

function resolveTarget(file, specifier) {
  const base = join(dirname(file), specifier);
  if (existsSync(`${base}.d.ts`)) return `${specifier}.js`;
  if (existsSync(join(base, 'index.d.ts'))) return `${specifier}/index.js`;
  return null;
}

let rewrittenCount = 0;
let touchedFiles = 0;

for (const file of files) {
  const source = readFileSync(file, 'utf8');
  let changed = false;
  const output = source.replace(
    SPECIFIER,
    (match, carrier, quote, specifier) => {
      if (SKIP.test(specifier)) return match;
      const target = resolveTarget(file, specifier);
      if (!target) return match;
      changed = true;
      rewrittenCount += 1;
      return `${carrier}${quote}${target}${quote}`;
    }
  );
  if (changed) {
    writeFileSync(file, output);
    touchedFiles += 1;
  }
}

console.log(
  `fix-dts-extensions: ${rewrittenCount} 个相对导入补 .js（${touchedFiles}/${files.length} 个 .d.ts 文件）`
);
