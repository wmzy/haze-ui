import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { expect } from 'vitest';

import { rscSafeDistPaths } from '../../scripts/rsc-safe.mjs';

const distDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../dist'
);
const built = existsSync(path.join(distDir, 'index.js'));

function collectJs(dir: string, prefix = ''): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    return entry.isDirectory()
      ? collectJs(path.join(dir, entry.name), rel)
      : entry.name.endsWith('.js')
        ? [rel]
        : [];
  });
}

const vendoredAssets = new Set(['coi-serviceworker.js']);

const jsFiles = built
  ? collectJs(distDir).filter((rel) => !vendoredAssets.has(rel))
  : [];

const useClientDirective = /^\s*(['"])use client\1;/;
const safeDistPaths = rscSafeDistPaths();

const distContract = built ? describe : describe.skip;
distContract('dist 发布契约：Node ESM / vitest 可直接 import', () => {
    it('JS 产物不残留 .css 说明符导入（Node 原生 ESM 解析不了 .css）', () => {
      const offenders = jsFiles.filter((rel) =>
        /(?:from\s*|import\s*)["'][^"']+\.css["']/.test(
          readFileSync(path.join(distDir, rel), 'utf8')
        )
      );
      expect(offenders).toEqual([]);
    });

    it('非 RSC-safe 模块首非空行是 use client 指令（Next.js App Router 客户端边界）', () => {
      const offenders = jsFiles.filter(
        (rel) =>
          !safeDistPaths.has(rel) &&
          !useClientDirective.test(readFileSync(path.join(distDir, rel), 'utf8'))
      );
      expect(offenders).toEqual([]);
    });

    it('RSC-safe 名单模块免 use client 指令，可作为 Server Component 直连', () => {
      const offenders = [...safeDistPaths].filter(
        (rel) =>
          !existsSync(path.join(distDir, rel)) ||
          useClientDirective.test(
            readFileSync(path.join(distDir, rel), 'utf8')
          )
      );
      expect(offenders).toEqual([]);
    });

    it('RSC-safe 模块的传递闭包不跨越客户端边界', () => {
      const importRe = /(?:from|import)\s*["']([^"']+)["']/g;
      const offenders: string[] = [];
      for (const start of safeDistPaths) {
        const seen = new Set<string>();
        const queue = [start];
        while (queue.length > 0) {
          const rel = queue.pop()!;
          if (seen.has(rel)) continue;
          seen.add(rel);
          const source = readFileSync(path.join(distDir, rel), 'utf8');
          for (const match of source.matchAll(importRe)) {
            const spec = match[1];
            if (!spec?.startsWith('.')) continue;
            const resolved = path
              .posix.normalize(path.posix.join(path.posix.dirname(rel), spec))
              .replace(/^\//, '');
            if (!safeDistPaths.has(resolved)) offenders.push(`${start} -> ${resolved}`);
            if (!seen.has(resolved)) queue.push(resolved);
          }
        }
      }
      expect([...new Set(offenders)].sort()).toEqual([]);
    });

    it('引擎依赖引用面收口：静态引入仅限各引擎的 allowlist 模块', () => {
      const peerImportRules = [
        {
          peer: '@dnd-kit',
          importRe: /(?:from|import)\s*["']@dnd-kit[^"']*["']/,
          allowlist: new Set([
            'components/TagGroup/SortableTagGroup.js',
            'components/TagInput/SortableTagInputCore.js',
            'components/Tabs/SortableTabList.js',
            'components/Tree/SortableTree.js',
            'utils/sortable.js',
            'utils/sortable-shared.js',
          ]),
        },
        {
          peer: 'qrcode',
          importRe: /(?:from|import)\s*["']qrcode(?:\/[^"']*)?["']/,
          allowlist: new Set(['components/QRCode/QRCode.js']),
        },
      ];
      for (const { peer, importRe, allowlist } of peerImportRules) {
        const offenders = jsFiles.filter(
          (rel) =>
            !allowlist.has(rel) &&
            importRe.test(readFileSync(path.join(distDir, rel), 'utf8'))
        );
        expect(offenders, `${peer}: imports outside its allowlist`).toEqual([]);
        const stale = [...allowlist].filter(
          (rel) =>
            existsSync(path.join(distDir, rel)) &&
            !importRe.test(readFileSync(path.join(distDir, rel), 'utf8'))
        );
        expect(stale, `${peer}: stale allowlist entries`).toEqual([]);
      }
    });

    it('barrel / form / headless / locales / 有状态组件 / 浮层原语仍注入 use client', () => {
      const mustBeClient = [
        'index.js',
        'form/index.js',
        'headless/index.js',
        'locales/index.js',
        'components/Switch/Switch.js',
        'components/Switch/index.js',
        'components/Button/Button.js',
        'utils/floating.js',
      ];
      const offenders = mustBeClient.filter(
        (rel) =>
          !existsSync(path.join(distDir, rel)) ||
          !useClientDirective.test(
            readFileSync(path.join(distDir, rel), 'utf8')
          )
      );
      expect(offenders).toEqual([]);
    });

    it('入口在裸 Node ESM 下可完整链接并执行（UMD 具名导出回归在此复现）', () => {
      const script = `import(${JSON.stringify(
        pathToFileURL(path.join(distDir, 'index.js')).href
      )})\n  .then((m) => { if (!m.Button) process.exit(2); })\n  .catch((e) => { console.error(e.message); process.exit(1); });`;
      execFileSync('node', ['--input-type=module', '-e', script], {
        stdio: 'pipe',
      });
    });
  }
);
