import * as path from 'path';
import { fileURLToPath } from 'url';

import { existsSync, readdirSync } from 'node:fs';

import { transformAsync } from '@babel/core';
import { defineConfig } from 'vite';
import type { Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import wyw from '@wyw-in-js/vite';

import { writeProps } from './scripts/generate-props.mjs';
import { writeA11yContracts } from './scripts/generate-a11y-contracts.mjs';
import { writeLlmsFull } from './scripts/generate-llms-full.mjs';
import { writeSearchIndex } from './scripts/generate-search-index.mjs';
import { writeSitemap } from './scripts/generate-sitemap.mjs';
import { writeSizeReport } from './scripts/generate-size-report.mjs';
import { isRscSafeModule } from './scripts/rsc-safe.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isLibBuild = process.env.BUILD_LIB === 'true';
const isDemoBuild = process.env.BUILD_DEMO === 'true';
const isDocsApp = isDemoBuild || (!isLibBuild && !process.env.VITEST);

const libEntries = [
  path.resolve(__dirname, 'src/lib/index.ts'),
  ...['ai', 'components', 'form', 'headless', 'hooks', 'icons', 'locales', 'tokens'].flatMap((group) => {
    const groupDir = path.resolve(__dirname, `src/lib/${group}`);
    if (!existsSync(groupDir)) return [];
    return readdirSync(groupDir, {
      withFileTypes: true,
    })
      .filter((entry) => entry.isDirectory())
      .map((dir) =>
        path.resolve(__dirname, `src/lib/${group}/${dir.name}/index.ts`)
      )
      .concat(
        group === 'components'
          ? []
          : [path.resolve(__dirname, `src/lib/${group}/index.ts`)]
      );
  }),
].filter((entry) => existsSync(entry));

const enableReactCompiler =
  process.env.HAZE_REACT_COMPILER === '1' || isLibBuild;

function jsxPlusPlugin(): Plugin {
  return {
    name: 'jsx-plus',
    enforce: 'pre',
    async transform(code, id) {
      if (
        !/\.[jt]sx?$/.test(id.split('?')[0]) ||
        id.includes('node_modules')
      ) {
        return;
      }
      const hasJsxPlus =
        code.includes('x-class') || code.includes('x-if');
      const compile =
        enableReactCompiler && !isRscSafeModule(id);
      if (!hasJsxPlus && !compile) return;
      const plugins: string[] = [];
      if (hasJsxPlus) {
        plugins.push('transform-jsx-condition', 'transform-jsx-class');
      }
      if (compile) {
        plugins.push('babel-plugin-react-compiler');
      }
      const result = await transformAsync(code, {
        filename: id,
        babelrc: false,
        configFile: false,
        parserOpts: { plugins: ['jsx', 'typescript'] },
        plugins,
      });
      if (!result?.code) return;
      return { code: result.code, map: result.map };
    },
  };
}

function propsDocgenPlugin(): Plugin {
  return {
    name: 'haze-ui-props-docgen',
    configResolved() {
      const { changed, componentCount } = writeProps(__dirname);
      if (changed) {
        console.log(
          `props-docgen: regenerated src/generated/props.json (${componentCount} components)`
        );
      }
      const a11y = writeA11yContracts(__dirname);
      if (a11y.changed) {
        console.log(
          `props-docgen: regenerated a11y-contracts.json (${a11y.componentCount} components)`
        );
      }
      const llms = writeLlmsFull(__dirname);
      if (llms.changed) {
        console.log(
          `props-docgen: regenerated llms-full.txt (${llms.componentCount} components)`
        );
      }
      const size = writeSizeReport(__dirname);
      if (size.changed) {
        console.log(
          `props-docgen: regenerated size-report.json (${size.familyCount} families)`
        );
      }
      const search = writeSearchIndex(__dirname);
      if (search.changed) {
        console.log(
          `props-docgen: regenerated search-index.json (${search.entryCount} entries)`
        );
      }
      const sitemap = writeSitemap(__dirname);
      if (sitemap.changed) {
        console.log(
          `props-docgen: regenerated public/sitemap.xml + robots.txt (${sitemap.urlCount} urls)`
        );
      }
    },
  };
}

const buildConfig = (() => {
  if (isLibBuild) {
    return {
      lib: {
        entry: libEntries,
        formats: ['es'] as const,
      },
      rollupOptions: {
        external: [
          'react',
          'react-dom',
          'react-dom/client',
          'react/jsx-runtime',
          'react/compiler-runtime',
          '@linaria/core',
          'react-use-control',
          'react-f0rm',
          'react-f0rm/resolvers/standard-schema',
          'react-f0rm/resolvers/zod',
          'react-f0rm/resolvers/yup',
          '@tanstack/react-table',
          'recharts',
          'qrcode',
          '@dnd-kit/core',
          '@dnd-kit/sortable',
          '@dnd-kit/utilities',
          '@tiptap/core',
          '@tiptap/react',
          '@tiptap/starter-kit',
          '@tiptap/extension-placeholder',
          '@tiptap/extension-link',
          '@tiptap/pm',
          'libphonenumber-js',
          'lucide-react',
        ],
        output: {
          preserveModules: true,
          preserveModulesRoot: 'src/lib',
          entryFileNames: '[name].js',
          banner: (chunk) =>
            isRscSafeModule(chunk.facadeModuleId) ? '' : "'use client';",
        },
      },
      cssCodeSplit: true,
    };
  }
  if (isDemoBuild) {
    return {
      outDir: 'dist',
    };
  }
  return undefined;
})();

const demoBase = process.env.HAZE_DEMO_BASE ?? '/haze-ui/';

export default defineConfig({
  base: isDemoBuild ? demoBase : '/',
  resolve: {
    alias: [
      {
        find: /^babel-runtime-jsx-plus$/,
        replacement: path.resolve(__dirname, 'src/lib/utils/classnames.ts'),
      },
      {
        find: /^@\/(.*)/,
        replacement: `${path.join(__dirname, 'src/$1')}`,
      },
    ],
  },
  server: {
    open: true,
    host: true,
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'credentialless',
    },
  },
  plugins: [
    jsxPlusPlugin(),
    ...(isDocsApp ? [propsDocgenPlugin()] : []),
    react({
      exclude: ['node_modules/**'],
    }),
    wyw({
      evaluate: false,
      sourceMap: true,
      exclude: ['node_modules/**'],
      classNameSlug: (hash, title, args) => `haze-${args.name}__${title}`,
    }),
  ],
  build: buildConfig,
  test: {
    globals: true,
    environment: 'jsdom',
    include: ['src/**/*.{test,spec}.{ts,tsx}', 'mcp/**/*.test.mjs'],
    setupFiles: ['./src/test-setup.ts'],
    css: false,
    fsModuleCache: false,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['src/lib/**/*.{ts,tsx}'],
      exclude: [
        'src/lib/**/*.test.{ts,tsx}',
        'src/lib/**/index.ts',
        'src/lib/tokens/**',
        '**/*.d.ts',
      ],
      thresholds: {
        statements: 70,
        branches: 70,
        functions: 70,
        lines: 70,
      },
    },
  },
});
