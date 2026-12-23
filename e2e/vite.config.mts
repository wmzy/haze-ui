import * as path from 'path';
import { fileURLToPath } from 'url';

import { transformAsync } from '@babel/core';
import react from '@vitejs/plugin-react';
import wyw from '@wyw-in-js/vite';
import { defineConfig } from 'vite';
import type { Plugin } from 'vite';

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..'
);

function jsxPlusPlugin(): Plugin {
  return {
    name: 'jsx-plus',
    enforce: 'pre',
    async transform(code, id) {
      if (!/\.[jt]sx$/.test(id) || id.includes('node_modules')) return;
      if (!code.includes('x-class') && !code.includes('x-if')) return;
      const result = await transformAsync(code, {
        filename: id,
        babelrc: false,
        configFile: false,
        parserOpts: { plugins: ['jsx', 'typescript'] },
        plugins: ['transform-jsx-condition', 'transform-jsx-class'],
      });
      if (!result?.code) return;
      return { code: result.code, map: result.map };
    },
  };
}

export default defineConfig({
  root: path.resolve(repoRoot, 'e2e/app'),
  build: {
    rollupOptions: {
      input: [
        path.resolve(repoRoot, 'e2e/app/index.html'),
        path.resolve(repoRoot, 'e2e/app/collision.html'),
        path.resolve(repoRoot, 'e2e/app/zoom.html'),
        path.resolve(repoRoot, 'e2e/app/reduced-motion.html'),
        path.resolve(repoRoot, 'e2e/app/forced-colors.html'),
        path.resolve(repoRoot, 'e2e/app/snapshots.html'),
        path.resolve(repoRoot, 'e2e/app/snapshots-overlays.html'),
        path.resolve(repoRoot, 'e2e/app/snapshots-wave5.html'),
        path.resolve(repoRoot, 'e2e/app/snapshots-wave6.html'),
        path.resolve(repoRoot, 'e2e/app/components/button.html'),
        path.resolve(repoRoot, 'e2e/app/components/pagination.html'),
        path.resolve(repoRoot, 'e2e/app/components/chatcontainer.html'),
        path.resolve(repoRoot, 'e2e/app/components/rtl-floating.html'),
        path.resolve(repoRoot, 'e2e/app/components/keyboard-critical.html'),
        path.resolve(repoRoot, 'e2e/app/components/mobile.html'),
        path.resolve(repoRoot, 'e2e/app/components/mobile-overlays.html'),
        path.resolve(repoRoot, 'e2e/app/components/screen-reader.html'),
        path.resolve(repoRoot, 'e2e/app/components/wcag22.html'),
        path.resolve(repoRoot, 'e2e/app/future.html'),
      ],
    },
  },
  resolve: {
    alias: [
      {
        find: /^babel-runtime-jsx-plus$/,
        replacement: path.resolve(repoRoot, 'src/lib/utils/classnames.ts'),
      },
    ],
  },
  server: {
    host: '127.0.0.1',
    port: 5199,
    strictPort: true,
    open: false,
    fs: {
      allow: [repoRoot],
    },
  },
  plugins: [
    jsxPlusPlugin(),
    react({ exclude: ['node_modules/**'] }),
    wyw({
      evaluate: false,
      sourceMap: true,
      exclude: ['node_modules/**'],
      classNameSlug: (hash, title, args) => `haze-${args.name}__${title}`,
    }),
  ],
});
