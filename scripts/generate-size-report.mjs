#!/usr/bin/env node
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';

import { defaultRoot, invokedDirectly, runCli, wroteLine } from './cli-utils.mjs';

const measureCss = (file) => {
  const content = readFileSync(file);
  return {
    cssBytes: content.length,
    cssGzipBytes: gzipSync(content, { level: 9 }).length,
  };
};

export function generateSizeReport(rootDir = defaultRoot()) {
  const cssDir = path.join(rootDir, 'dist', 'css');
  const aggregateFile = path.join(rootDir, 'dist', 'haze-ui.css');
  const distAvailable = existsSync(cssDir) && existsSync(aggregateFile);

  const families = [];
  let aggregate = null;
  if (distAvailable) {
    const names = readdirSync(cssDir)
      .filter((name) => name.endsWith('.css'))
      .sort((a, b) =>
        a === 'tokens.css' ? -1 : b === 'tokens.css' ? 1 : a.localeCompare(b)
      );
    for (const name of names) {
      families.push({
        family: name.slice(0, -'.css'.length),
        ...measureCss(path.join(cssDir, name)),
      });
    }
    aggregate = { family: 'haze-ui', ...measureCss(aggregateFile) };
  }
  return { distAvailable, families, aggregate };
}

const sameFamily = (a, b) =>
  a === b ||
  (a !== null &&
    b !== null &&
    a.family === b.family &&
    a.cssBytes === b.cssBytes &&
    a.cssGzipBytes === b.cssGzipBytes);

const sameFamilyList = (a = [], b = []) =>
  a.length === b.length && a.every((row, i) => sameFamily(row, b[i]));

export function writeSizeReport(rootDir = defaultRoot()) {
  const data = generateSizeReport(rootDir);
  const outDir = path.join(rootDir, 'src/generated');
  const outFile = path.join(outDir, 'size-report.json');
  mkdirSync(outDir, { recursive: true });

  const previous = existsSync(outFile)
    ? JSON.parse(readFileSync(outFile, 'utf8'))
    : null;
  const unchanged =
    previous !== null &&
    previous.distAvailable === data.distAvailable &&
    sameFamilyList(previous.families, data.families) &&
    sameFamily(previous.aggregate, data.aggregate);

  if (!unchanged) {
    const report = { generatedAt: new Date().toISOString(), ...data };
    writeFileSync(outFile, `${JSON.stringify(report, null, 2)}\n`);
  }
  return {
    changed: !unchanged,
    outFile,
    familyCount: data.families.length,
    distAvailable: data.distAvailable,
  };
}

if (invokedDirectly(import.meta.url)) {
  runCli('generate-size-report', (started) => {
    const { changed, outFile, familyCount, distAvailable } = writeSizeReport();
    if (!distAvailable) {
      console.warn(
        'generate-size-report: dist/ CSS not found — wrote an empty report; run pnpm build to regenerate'
      );
    }
    return `${familyCount} families, ${wroteLine(started, changed, outFile)}`;
  });
}
