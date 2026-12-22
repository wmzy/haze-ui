#!/usr/bin/env node
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const distDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const cssDir = path.join(distDir, 'css');

const kebab = (name) =>
  name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2').toLowerCase();

function collectModuleCss(dir = distDir, prefix = '') {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      files.push(...collectModuleCss(path.join(dir, entry.name), rel));
    } else if (entry.name.endsWith('.wyw-in-js.css')) {
      files.push(rel);
    }
  }
  return files;
}

const moduleCssFiles = collectModuleCss().sort();
if (moduleCssFiles.length === 0) {
  console.error('split-css: no *.wyw-in-js.css found under dist/ — did the lib build run?');
  process.exit(1);
}

const sharedLayers = {
  'utils/floating': [
    'combobox',
    'context-menu',
    'datepicker',
    'dropdown-menu',
    'menu',
    'navigation-menu',
    'notification-center',
    'popconfirm',
    'popover',
    'select',
    'tree-select',
    'tooltip',
  ],
  'utils/sortable': ['tag-group'],
  'utils/sortable-handle': ['tag-group'],
  'utils/sr-only': [
    'chart',
    'chat-message',
    'color-picker',
    'file-input',
    'file-preview',
    'image-crop',
    'inline-completion',
    'otp-input',
    'rating',
    'rich-text-editor',
    'segmented',
    'select',
    'streaming-text',
    'switch',
    'tag-input',
    'tabs',
    'trace',
    'visually-hidden',
  ],
  'utils/truncate': [
    'cascader',
    'conversation-list',
    'copy-button',
    'file-preview',
    'heatmap',
    'schedule',
    'select',
    'tree',
    'tree-select',
    'typography',
    'upload',
  ],
  'utils/unsupported-skin': ['image-crop', 'signature'],
  'utils/menu-skins': ['menu', 'dropdown-menu', 'context-menu', 'cascader', 'command'],
  'utils/submenu': ['menu', 'dropdown-menu'],
  'utils/nav-item-skin': ['tab-bar', 'activity-rail', 'sidebar', 'conversation-list'],
  'utils/field-skin': [
    'chat-input',
    'color-picker',
    'combobox',
    'command',
    'date-range-picker',
    'datepicker',
    'file-input',
    'inline-completion',
    'inline-edit',
    'input',
    'mentions',
    'model-picker',
    'number-input',
    'otp-input',
    'prompt-input',
    'rich-text-editor',
    'select',
    'signature',
    'tag-input',
    'textarea',
    'time-picker',
  ],
  'utils/tag-skin': ['prompt-input', 'tag-input', 'tag-group'],
  'utils/suggest-list-skin': ['mentions', 'prompt-input'],
  'utils/state-option-skin': ['combobox', 'command'],
  'utils/quiet-button-skin': [
    'async-section',
    'chat-message',
    'ellipsis',
    'error-boundary',
    'file-preview',
    'image',
    'notification-center',
    'pagination',
    'queue',
    'sidebar',
    'sources',
    'spoiler',
    'transfer',
  ],
  'utils/button-variant-skin': ['back-to-top', 'button', 'float-button', 'toggle'],
  'utils/disclosure-skin': ['accordion', 'disclosure'],
  'utils/timeline-skin': [
    'json-view',
    'plan',
    'queue',
    'sources',
    'step-timeline',
    'task-list',
    'timeline',
    'tool-call-card',
    'trace',
  ],
  'utils/disclosure-chevron': ['json-view', 'sources', 'step-timeline', 'trace'],
  'utils/preset-list-skin': ['datepicker', 'date-range-picker'],
  'utils/picker-trigger': [
    'cascader',
    'combobox',
    'datepicker',
    'mentions',
    'model-picker',
    'prompt-input',
    'select',
    'time-picker',
    'tree',
    'tree-select',
  ],
  'utils/picker-chips': ['combobox', 'select', 'tree-select'],
  'utils/choice-skin': ['checkbox', 'radio', 'tree'],
  'utils/check-glyph': ['checkbox', 'select'],
  'utils/grip-skin': ['resizable', 'splitter'],
  'utils/status-skin': [
    'alert',
    'async-section',
    'banner',
    'badge',
    'chip',
    'mark',
    'notification-center',
    'tag',
    'toast',
    'error-boundary',
  ],
  'utils/callout-skin': ['alert', 'async-section', 'banner', 'error-boundary', 'toast'],
  'utils/status-solid-skin': [
    'indicator',
    'progress',
    'timeline',
    'token-counter',
    'tool-call-card',
  ],
  'utils/status-stroke-skin': ['progress', 'sparkline'],
  'utils/spinner-glyph': ['spinner', 'toast', 'async-section', 'tree'],
  'utils/citation-skin': ['sources', 'inline-citation'],
  'utils/panel-skin': [
    'cascader',
    'color-picker',
    'confirm-dialog',
    'dialog',
    'datepicker',
    'hover-card',
    'inline-citation',
    'navigation-menu',
    'notification-center',
    'popconfirm',
    'popover',
    'time-picker',
    'tooltip',
    'tree-select',
  ],
  'utils/danger-remap': ['popconfirm', 'confirm-dialog'],
  'utils/dialog-skin': ['dialog', 'drawer', 'confirm-dialog', 'bottom-sheet', 'tour'],
  'utils/focus-ring': [
    'activity-rail',
    'back-to-top',
    'breadcrumb',
    'button',
    'calendar',
    'chat-container',
    'color-picker',
    'conversation-list',
    'data-table',
    'drawer',
    'float-button',
    'image',
    'inline-citation',
    'json-view',
    'navigation-bar',
    'navigation-menu',
    'pagination',
    'rating',
    'schedule',
    'segmented',
    'sidebar',
    'signature',
    'splitter',
    'status-bar',
    'switch',
    'tab-bar',
    'tabs',
    'time-picker',
    'toast',
    'toggle',
    'toolbar',
  ],
  'utils/seam-skin': ['input-group', 'phone-input', 'button-group'],
  'utils/prose-skin': ['rich-text-editor', 'markdown-renderer'],
  'utils/meter-skin': ['meter', 'plan', 'token-counter'],
  'utils/segmented-field': ['date-field', 'time-field'],
  'utils/mono-panel-skin': ['diff-viewer', 'log-viewer'],
  'utils/tabular-nums': ['count-up', 'countdown'],
  'components/FloatButton/float-button-styles': ['back-to-top'],
  'components/Avatar/avatar-styles': ['avatar-group'],
};

function groupOfModule(rel) {
  const segments = rel.split('/');
  if (segments[0] === 'tokens') return 'tokens';
  if (segments[0] === 'components') return kebab(segments[1]);
  if (segments[0] === 'form') return 'form';
  if (segments[0] === 'utils') return null;
  console.error(`split-css: unexpected module CSS location ${rel}`);
  return process.exit(1);
}

const groups = new Map();
for (const rel of moduleCssFiles) {
  const name = groupOfModule(rel);
  if (name === null) continue;
  if (!groups.has(name)) groups.set(name, []);
  groups.get(name).push(rel);
}

for (const [key, consumers] of Object.entries(sharedLayers)) {
  const rel = `${key}.wyw-in-js.css`;
  if (!moduleCssFiles.includes(rel)) {
    console.error(`split-css: shared layer ${key} emitted no module CSS — stale sharedLayers entry?`);
    process.exit(1);
  }
  for (const name of consumers) {
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push(rel);
  }
}

const read = (rel) => readFileSync(path.join(distDir, rel), 'utf8').trim();
const banner = (name) => `/* haze-ui ${name} — generated by scripts/split-css.mjs, do not edit */`;

const wrapLayer = (body) => `@layer haze {\n${body}\n}\n`;

mkdirSync(cssDir, { recursive: true });

const orderedNames = [...groups.keys()].sort((a, b) =>
  a === 'tokens' ? -1 : b === 'tokens' ? 1 : a.localeCompare(b)
);

for (const name of orderedNames) {
  const body = groups.get(name).map(read).join('\n');
  writeFileSync(path.join(cssDir, `${name}.css`), `${banner(name)}\n${wrapLayer(body)}`);
}

const aggregate = orderedNames.map((name) => wrapLayer(groups.get(name).map(read).join('\n'))).join('\n');
writeFileSync(path.join(distDir, 'haze-ui.css'), aggregate);

const classSet = (css) => new Set(css.match(/\.haze-[A-Za-z0-9_-]+/g) ?? []);
const union = new Set();
for (const rel of moduleCssFiles) {
  for (const cls of classSet(read(rel))) union.add(cls);
}
const aggregateClasses = classSet(aggregate);
const missing = [...union].filter((c) => !aggregateClasses.has(c));
const extra = [...aggregateClasses].filter((c) => !union.has(c));
if (missing.length > 0 || extra.length > 0) {
  console.error(`split-css: aggregate mismatch (missing: ${missing}, extra: ${extra})`);
  process.exit(1);
}


function fail(message) {
  console.error(`split-css: ${message}`);
  process.exit(1);
}

const indexCode = readFileSync(path.join(distDir, 'index.js'), 'utf8');

const bindings = new Map();
for (const m of indexCode.matchAll(
  /import\s+(?:([$\w]+)\s*,\s*)?(?:\{([^}]*)\}|\*\s+as\s+([$\w]+)|([$\w]+))\s+from\s*["']([^"']+)["']/g
)) {
  const [, defaultWithNamed, named, namespace, def, spec] = m;
  if (def) bindings.set(def, spec);
  if (defaultWithNamed) bindings.set(defaultWithNamed, spec);
  if (namespace) bindings.set(namespace, spec);
  if (!named) continue;
  for (const clause of named.split(',')) {
    const parsed = clause.trim().match(/^([$\w]+)(?:\s+as\s+([$\w]+))?$/);
    if (!parsed) fail(`unparsable import clause "${clause.trim()}" in dist/index.js`);
    bindings.set(parsed[2] ?? parsed[1], spec);
  }
}

const exported = new Map();
for (const m of indexCode.matchAll(/^export\s*\{([^}]*)\}\s*;?\s*$/gm)) {
  for (const clause of m[1].split(',')) {
    const parsed = clause.trim().match(/^([$\w]+)(?:\s+as\s+([$\w]+))?$/);
    if (!parsed) fail(`unparsable export clause "${clause.trim()}" in dist/index.js`);
    const name = parsed[2] ?? parsed[1];
    const spec = bindings.get(parsed[1]);
    if (!spec) fail(`export "${name}" (local "${parsed[1]}") has no matching import in dist/index.js`);
    exported.set(name, spec);
  }
}
if (exported.size === 0) fail('no exports parsed from dist/index.js — build output shape changed?');

const families = {};
const noCss = [];
for (const [name, spec] of exported) {
  if (!spec.startsWith('./')) {
    noCss.push(name);
    continue;
  }
  const base = spec.slice(2).replace(/\.js$/, '');
  const segments = base.split('/');
  const family =
    segments[0] === 'components'
      ? segments.slice(0, 2).join('/')
      : segments[0] === 'form'
        ? 'form'
        : base;
  const css = moduleCssFiles.find(
    (rel) => rel === `${family}.wyw-in-js.css` || rel.startsWith(`${family}/`)
  );
  if (css) {
    families[name] = groupOfModule(css);
  } else {
    const fallback =
      family.startsWith('components/')
        ? kebab(family.split('/')[1])
        : family === 'form' || family === 'tokens'
          ? family
          : null;
    if (fallback !== null && groups.has(fallback)) families[name] = fallback;
    else noCss.push(name);
  }
}

const unreachable = orderedNames.filter((n) => !Object.values(families).includes(n));
if (unreachable.length > 0) {
  fail(`css groups without any barrel export: ${unreachable.join(', ')} — export them or drop the css`);
}


function collectJsModules(dir = distDir, prefix = '') {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      files.push(...collectJsModules(path.join(dir, entry.name), rel));
    } else if (entry.name.endsWith('.js')) {
      files.push(rel);
    }
  }
  return files;
}
const jsModules = new Set(collectJsModules());

function cssGroupOfModulePath(rel) {
  const segments = rel.split('/');
  const family =
    segments[0] === 'components'
      ? segments.slice(0, 2).join('/')
      : segments[0] === 'form'
        ? 'form'
        : null;
  if (!family) return null;
  const css = moduleCssFiles.find(
    (rel) => rel === `${family}.wyw-in-js.css` || rel.startsWith(`${family}/`)
  );
  return css ? groupOfModule(css) : null;
}

const edgePattern = /(?:\bfrom\s*|import\s*)['"]([^'"]+)['"]/g;

const edgeCache = new Map();
function edgesOf(rel) {
  let edges = edgeCache.get(rel);
  if (edges) return edges;
  edges = [];
  const code = readFileSync(path.join(distDir, rel), 'utf8');
  const dir = path.posix.dirname(rel);
  for (const m of code.matchAll(edgePattern)) {
    const spec = m[1];
    if (!spec.startsWith('.') || !spec.endsWith('.js')) continue;
    const resolved = path.posix.normalize(path.posix.join(dir, spec));
    if (jsModules.has(resolved)) edges.push(resolved);
  }
  edgeCache.set(rel, edges);
  return edges;
}

const dependencies = {};
for (const [name, spec] of exported) {
  if (!spec.startsWith('./')) continue;
  const root = spec.slice(2);
  const own = families[name] ?? null;
  const found = new Set();
  const stack = [root];
  const seen = new Set();
  while (stack.length > 0) {
    const rel = stack.pop();
    if (seen.has(rel)) continue;
    seen.add(rel);
    const group = cssGroupOfModulePath(rel.replace(/\.js$/, ''));
    if (group && group !== 'tokens' && group !== own) found.add(group);
    stack.push(...edgesOf(rel));
  }
  if (found.size > 0) dependencies[name] = [...found].sort();
}

const manifest = {
  families: Object.fromEntries(Object.keys(families).sort().map((k) => [k, families[k]])),
  noCss: [...noCss].sort(),
  dependencies: Object.fromEntries(
    Object.keys(dependencies).sort().map((k) => [k, dependencies[k]])
  ),
};
writeFileSync(path.join(distDir, 'css-manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);

for (const rel of moduleCssFiles) {
  rmSync(path.join(distDir, rel));
}
stripDanglingCssImports();

function stripDanglingCssImports() {
  const jsExtensions = new Set(['.js', '.cjs', '.mjs']);
  const esmImport = /import\s*["'][^"']*\.wyw-in-js\.css["'];?/g;
  const cjsRequire = /require\(\s*["'][^"']*\.wyw-in-js\.css["']\s*\);?/g;
  const strip = (dir = distDir) => {
    let stripped = 0;
    for (const entry of readdirSync(dir, {withFileTypes: true})) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        stripped += strip(full);
      } else if (jsExtensions.has(path.extname(entry.name))) {
        const code = readFileSync(full, 'utf8');
        const next = code.replace(esmImport, '').replace(cjsRequire, '');
        if (next !== code) {
          writeFileSync(full, next);
          stripped += 1;
        }
      }
    }
    return stripped;
  };
  const strippedFiles = strip();
  if (strippedFiles === 0) {
    console.error('split-css: no .wyw-in-js.css imports found in dist JS — build output shape changed?');
    process.exit(1);
  }
  console.log(`split-css: stripped dangling css imports from ${strippedFiles} JS files`);
}

const perComponent = orderedNames.filter((n) => n !== 'tokens').length;
console.log(
  `split-css: ${perComponent} component files + tokens.css + haze-ui.css (${union.size} classes) written to dist/css`
);
console.log(
  `split-css: css-manifest.json written (${Object.keys(families).length} families, ${noCss.length} noCss, ${Object.keys(dependencies).length} with dependencies)`
);
