#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import {
  defaultRoot,
  invokedDirectly,
  readJson,
  runCli,
  wroteLine,
} from './cli-utils.mjs';
import { readComponentGroups } from './component-groups.mjs';
import { generateSitemapRoutes } from './generate-sitemap.mjs';

// GitHub Pages serves `route.html` at `/route` with a 200 (extensionless
// "pretty" URLs). Without these shells every docs deep link fell through to
// the SPA `404.html` fallback: fine in a browser, but a 404 status carrying
// the home page's <title> / og:url is what crawlers, link checkers, AI
// fetchers and link previews saw for every route the sitemap advertises.

const SITE_TITLE = 'Haze UI — Accessible React Component Library';

const capitalize = (word) =>
  /^ai$/i.test(word) ? 'AI' : word.charAt(0).toUpperCase() + word.slice(1);

const escapeHtml = (text) =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

/** `<title>` text for a docs route: the sidebar name on component / API
 *  pages, the last path segment (title-cased) everywhere else. */
export function routeTitle(route, componentNames) {
  if (route === '/') return SITE_TITLE;
  const segments = route.split('/').filter(Boolean);
  const [head, slug] = segments;
  const name =
    segments.length === 2 && (head === 'components' || head === 'api')
      ? componentNames.get(slug)
      : undefined;
  if (name) {
    return head === 'api' ? `${name} API — Haze UI` : `${name} — Haze UI`;
  }
  return `${segments.at(-1).split('-').map(capitalize).join(' ')} — Haze UI`;
}

const replaceOnce = (html, pattern, replacement, what) => {
  if (!pattern.test(html)) {
    throw new Error(
      `generate-route-shells: index.html has no ${what} — template changed?`
    );
  }
  return html.replace(pattern, replacement);
};

export function renderShell(html, { title, url }) {
  const titled = replaceOnce(
    replaceOnce(
      html,
      /<title>[\s\S]*?<\/title>/,
      `<title>${escapeHtml(title)}</title>`,
      '<title>'
    ),
    /(<meta\s+property="og:title"\s+content=")[^"]*(")/,
    `$1${escapeHtml(title)}$2`,
    'og:title meta'
  );
  return replaceOnce(
    titled,
    /(<meta\s+property="og:url"\s+content=")[^"]*(")/,
    `$1${escapeHtml(url)}$2`,
    'og:url meta'
  );
}

export function writeRouteShells({
  rootDir = defaultRoot(),
  outDir = path.join(rootDir, 'dist'),
  basePath,
} = {}) {
  const pkg = readJson(rootDir, 'package.json');
  const base =
    basePath ?? process.env.HAZE_DEMO_BASE ?? new URL(pkg.homepage).pathname;
  const origin = new URL(base, pkg.homepage).href;
  const indexPath = path.join(outDir, 'index.html');
  if (!existsSync(indexPath)) {
    throw new Error(
      `generate-route-shells: ${path.relative(rootDir, indexPath)} not found — run the demo build first`
    );
  }
  const html = readFileSync(indexPath, 'utf8');
  const componentNames = new Map(
    readComponentGroups(rootDir)
      .groups.flatMap((group) => group.items)
      .map((item) => [item.route, item.name])
  );
  const outFiles = generateSitemapRoutes(rootDir)
    .filter((route) => route !== '/')
    .map((route) => {
      const rel = `${route.replace(/^\//, '')}.html`;
      const file = path.join(outDir, rel);
      mkdirSync(path.dirname(file), { recursive: true });
      writeFileSync(
        file,
        renderShell(html, {
          title: routeTitle(route, componentNames),
          url: `${origin}${route.replace(/^\//, '')}`,
        })
      );
      return file;
    });
  return { outFiles, basePath: base };
}

if (invokedDirectly(import.meta.url)) {
  runCli('generate-route-shells', (started) => {
    const args = process.argv.slice(2);
    const baseArg = args.find((arg) => arg.startsWith('--base='));
    const outDir = args.find((arg) => !arg.startsWith('--'));
    const { outFiles } = writeRouteShells({
      outDir: outDir === undefined ? undefined : path.resolve(outDir),
      basePath: baseArg === undefined ? undefined : baseArg.slice('--base='.length),
    });
    return `${outFiles.length} routes, ${wroteLine(started, true, path.dirname(outFiles[0]))}`;
  });
}
