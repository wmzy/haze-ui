import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { expect } from 'vitest';

const distDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../dist'
);
const built = existsSync(path.join(distDir, 'css-manifest.json'));

type CssManifest = {
  families: Record<string, string>;
  noCss: string[];
  dependencies: Record<string, string[]>;
};

const manifest = built
  ? (JSON.parse(
      readFileSync(path.join(distDir, 'css-manifest.json'), 'utf8')
    ) as CssManifest)
  : { families: {}, noCss: [], dependencies: {} };

const manifestContract = built ? describe : describe.skip;
manifestContract('dist 发布契约：css-manifest.json 与产物一致', () => {
  const families = manifest.families;
  const noCss = manifest.noCss;

  it('形状：{families: Record<string, string>, noCss: string[]}', () => {
    expect(families).toBeTruthy();
    expect(noCss).toBeTruthy();
    for (const [name, css] of Object.entries(families)) {
      expect(name).toMatch(/^\w+$/);
      expect(css).toMatch(/^[\w-]+$/);
    }
    for (const name of noCss) expect(name).toMatch(/^\w+$/);
  });

  it('纯逻辑导出与有样式导出不相交', () => {
    const overlap = noCss.filter((name) => name in families);
    expect(overlap).toEqual([]);
  });

  it('运行时导出面被 families ∪ noCss 精确划分（新增导出漏入 manifest 即红）', () => {
    const script = `import(${JSON.stringify(
      pathToFileURL(path.join(distDir, 'index.js')).href
    )})\n  .then((m) => { console.log(JSON.stringify(Object.keys(m).sort())); })\n  .catch((e) => { console.error(e.message); process.exit(1); });`;
    const stdout = execFileSync('node', ['--input-type=module', '-e', script], {
      encoding: 'utf8',
      stdio: 'pipe',
    });
    const runtimeExports = JSON.parse(stdout) as string[];
    expect(runtimeExports).toEqual(
      [...Object.keys(families), ...noCss].sort()
    );
  });

  it('families 值集合 = dist/css 实际 css 文件集合', () => {
    const cssFiles = readdirSync(path.join(distDir, 'css'))
      .filter((f) => f.endsWith('.css'))
      .map((f) => f.replace(/\.css$/, ''))
      .sort();
    expect([...new Set(Object.values(families))].sort()).toEqual(cssFiles);
  });

  it('dependencies：键 ⊆ 导出面、值 ⊆ 存在的 css 文件、不含自身 family', () => {
    const cssFiles = new Set(
      readdirSync(path.join(distDir, 'css'))
        .filter((f) => f.endsWith('.css'))
        .map((f) => f.replace(/\.css$/, ''))
    );
    cssFiles.delete('tokens');
    const exports_ = new Set([...Object.keys(families), ...noCss]);
    for (const [name, deps] of Object.entries(manifest.dependencies)) {
      expect(exports_.has(name), `${name} not an export`).toBe(true);
      expect(deps.length).toBeGreaterThan(0);
      for (const dep of deps) {
        expect(cssFiles.has(dep), `${name} -> ${dep}.css does not exist`).toBe(true);
        expect(dep).not.toBe(families[name]);
      }
    }
  });

  it('dependencies 覆盖跨家族渲染面（Button loading → spinner 的前科）', () => {
    expect(manifest.dependencies.Button).toContain('spinner');
    expect(manifest.dependencies.DateTimePicker).toContain('datepicker');
  });
});
