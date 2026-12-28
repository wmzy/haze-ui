#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import ts from 'typescript';

import {
  defaultRoot,
  invokedDirectly,
  readJson,
  runCli,
  wroteLine,
} from './cli-utils.mjs';
import { parseSource } from './ts-source.mjs';

const COMPONENT_ROUTE = '/components/:name';

function readStaticRoutes(rootDir) {
  const sourceFile = parseSource(
    path.join(rootDir, 'src/views/index.tsx')
  );
  const routes = [];
  const visit = (node) => {
    if (
      ts.isPropertyAssignment(node) &&
      ts.isIdentifier(node.name) &&
      node.name.text === 'path' &&
      ts.isStringLiteral(node.initializer)
    ) {
      routes.push(node.initializer.text);
    }
    ts.forEachChild(node, visit);
  };
  ts.forEachChild(sourceFile, visit);
  return [...new Set(routes)];
}

function readComponentRoutes(rootDir) {
  const sourceFile = parseSource(
    path.join(rootDir, 'src/views/ComponentDetail/index.tsx')
  );
  for (const statement of sourceFile.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    for (const decl of statement.declarationList.declarations) {
      if (!ts.isIdentifier(decl.name) || decl.name.text !== 'demos') continue;
      if (!ts.isObjectLiteralExpression(decl.initializer)) continue;
      const routes = [];
      for (const prop of decl.initializer.properties) {
        if (!ts.isPropertyAssignment(prop)) continue;
        if (ts.isIdentifier(prop.name) || ts.isStringLiteral(prop.name)) {
          routes.push(prop.name.text);
        }
      }
      return routes;
    }
  }
  throw new Error(
    'generate-sitemap: `const demos = { ... }` not found in src/views/ComponentDetail/index.tsx'
  );
}

const escapeXml = (text) =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export function generateSitemapRoutes(rootDir = defaultRoot()) {
  const staticRoutes = readStaticRoutes(rootDir);
  if (!staticRoutes.includes(COMPONENT_ROUTE)) {
    throw new Error(
      `generate-sitemap: ${COMPONENT_ROUTE} missing from src/views/index.tsx — route table changed?`
    );
  }
  const componentRoutes = readComponentRoutes(rootDir);
  if (componentRoutes.length === 0) {
    throw new Error(
      'generate-sitemap: demo registry in src/views/ComponentDetail/index.tsx is empty'
    );
  }
  // Every `:param` route shares the demo registry's slugs (`/components/:name`
  // and `/api/:componentId`): expand each per component so the sitemap never
  // advertises a literal `:param` path.
  return staticRoutes.flatMap((route) =>
    route.includes('/:')
      ? componentRoutes.map((name) => route.replace(/\/:[^/]+$/, `/${name}`))
      : [route]
  );
}

export function writeSitemap(rootDir = defaultRoot()) {
  const pkg = readJson(rootDir, 'package.json');
  if (typeof pkg.homepage !== 'string' || !/^https?:\/\//.test(pkg.homepage)) {
    throw new Error(
      'generate-sitemap: package.json "homepage" must be the deployed site URL'
    );
  }
  const origin = pkg.homepage.replace(/\/+$/, '');
  const routes = generateSitemapRoutes(rootDir);

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    (route) =>
      `  <url><loc>${escapeXml(
        route === '/' ? `${origin}/` : `${origin}${route}`
      )}</loc></url>`
  )
  .join('\n')}
</urlset>
`;
  const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${origin}/sitemap.xml
`;

  const outDir = path.join(rootDir, 'public');
  mkdirSync(outDir, { recursive: true });
  let changed = false;
  const outFiles = [];
  for (const [file, content] of [
    ['sitemap.xml', sitemapXml],
    ['robots.txt', robotsTxt],
  ]) {
    const outFile = path.join(outDir, file);
    const unchanged =
      existsSync(outFile) &&
      readFileSync(outFile, 'utf8').trimEnd() === content.trimEnd();
    if (!unchanged) {
      writeFileSync(outFile, content);
      changed = true;
    }
    outFiles.push(outFile);
  }
  return { changed, outFiles, urlCount: routes.length };
}

if (invokedDirectly(import.meta.url)) {
  runCli('generate-sitemap', (started) => {
    const { changed, outFiles, urlCount } = writeSitemap();
    return `${urlCount} urls, ${wroteLine(started, changed, outFiles)}`;
  });
}
