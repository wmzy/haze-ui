import generatedProps from '@/generated/props.json';


type GeneratedComponentEntry = {
  routeKey: string;
  cssFamily?: string;
};

export type StackblitzProject = {
  title: string;
  template: 'node';
  files: Record<string, string>;
  openFile: string;
};

const KNOWN_RUNTIME_DEPS: Record<string, string> = {
  'react-icons': '^5.7.0',
  'lucide-react': '^1.41.0',
  '@linaria/core': '^8.2.0',
  '@tanstack/react-table': '^9.2.4',
  'react-use-control': '^1.6.0',
  zod: '^4.6.1',
};

const REACT_VERSION = '^19.2.8';
const HAZE_UI_VERSION = '^1.21.0';

const IMPORT_SPECIFIER_RE =
  /(?:\bfrom\s*|\bimport\s*\(?\s*|\brequire\s*\(\s*)['"]([^'"]+)['"]/g;

function packageNameOf(specifier: string): string {
  const parts = specifier.split('/');
  return specifier.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0]!;
}

function cssFamilyFor(name: string): string | undefined {
  const components =
    generatedProps.components as Record<string, GeneratedComponentEntry>;
  return Object.values(components).find((entry) => entry.routeKey === name)
    ?.cssFamily;
}

function inferDependencies(source: string): Record<string, string> {
  const deps: Record<string, string> = {};
  for (const match of source.matchAll(IMPORT_SPECIFIER_RE)) {
    const specifier = match[1]!;
    if (specifier.startsWith('.') || specifier.startsWith('/')) continue;
    const pkg = packageNameOf(specifier);
    const version = KNOWN_RUNTIME_DEPS[pkg];
    if (version && !(pkg in deps)) deps[pkg] = version;
  }
  return deps;
}

const indexHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>haze-ui demo</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`;

const playgroundMain = `import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
`;

const viteConfig = `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // demo 源码统一从 '@/lib' 导入组件，直接解析到 npm 包
      '@/lib': 'haze-ui',
    },
  },
});
`;

export type StackblitzProjectOptions = {
  files?: Record<string, string>;
  cssFamilies?: string[];
  openFile?: string;
};

function buildPackageJson(extraDeps: Record<string, string>): string {
  const pkg = {
    name: 'haze-ui-demo',
    private: true,
    version: '0.0.0',
    type: 'module',
    scripts: { dev: 'vite' },
    dependencies: {
      react: REACT_VERSION,
      'react-dom': REACT_VERSION,
      'haze-ui': HAZE_UI_VERSION,
      ...extraDeps,
    },
    devDependencies: {
      vite: '^7.3.7',
      '@vitejs/plugin-react': '^5.2.0',
      typescript: '^6.0.3',
    },
  };
  return `${JSON.stringify(pkg, null, 2)}\n`;
}

function buildDemoProject(
  name: string,
  source: string,
  options: StackblitzProjectOptions
): StackblitzProject {
  const extraFiles = options.files ?? {};
  const routeFamily = cssFamilyFor(name);
  const cssFamilies = [
    ...new Set([...(routeFamily ? [routeFamily] : []), ...(options.cssFamilies ?? [])]),
  ];
  const cssImports = [
    "import 'haze-ui/css/tokens.css';",
    ...cssFamilies.map((family) => `import 'haze-ui/css/${family}.css';`),
  ].join('\n');

  const main = `import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { lightTheme, spacing, typography, motion } from 'haze-ui';
import App from './App';

${cssImports}

// tokens.css 只定义 token 类，不自动应用 —— 挂到 <html> 上整页生效。
document.documentElement.classList.add(lightTheme, spacing, typography, motion);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
`;

  return {
    title: `haze-ui · ${name} demo`,
    template: 'node',
    files: {
      'package.json': buildPackageJson(
        inferDependencies([source, ...Object.values(extraFiles)].join('\n'))
      ),
      'vite.config.ts': viteConfig,
      'index.html': indexHtml,
      'src/main.tsx': main,
      'src/App.tsx': source,
      ...extraFiles,
    },
    openFile: options.openFile ?? 'src/App.tsx',
  };
}


export type PropsPlaygroundProjectInput = {
  componentName: string;
  importStatement: string;
  propsState: Record<string, unknown>;
};

export type PropsPlaygroundProject = StackblitzProject & {
  skipped: string[];
};

function serializeJsxProp(name: string, value: unknown): string | undefined {
  if (value === true) return name;
  if (value === false) return `${name}={false}`;
  if (typeof value === 'number') return `${name}={${value}}`;
  if (typeof value === 'string') {
    return /["\n\r]/.test(value)
      ? `${name}={${JSON.stringify(value)}}`
      : `${name}="${value}"`;
  }
  return undefined;
}

function buildPlaygroundProject(
  input: PropsPlaygroundProjectInput
): PropsPlaygroundProject {
  const { componentName, importStatement, propsState } = input;
  const attributes: string[] = [];
  const skipped: string[] = [];
  for (const [prop, value] of Object.entries(propsState)) {
    const attribute = serializeJsxProp(prop, value);
    if (attribute === undefined) skipped.push(prop);
    else attributes.push(attribute);
  }

  const pad = '      ';
  const element =
    attributes.length === 0
      ? `${pad}<${componentName} />`
      : `${pad}<${componentName}\n${attributes
          .map((attribute) => `        ${attribute}`)
          .join('\n')}\n${pad}/>`;

  const app = `${importStatement}
import { lightTheme, spacing, typography, motion } from 'haze-ui';

import 'haze-ui/styles.css';

export default function App() {
  return (
    <div className={\`\${lightTheme} \${spacing} \${typography} \${motion}\`}>
${element}
    </div>
  );
}
`;

  return {
    title: `haze-ui · ${componentName} playground`,
    template: 'node',
    files: {
      'package.json': buildPackageJson({}),
      'vite.config.ts': viteConfig,
      'index.html': indexHtml,
      'src/main.tsx': playgroundMain,
      'src/App.tsx': app,
    },
    openFile: 'src/App.tsx',
    skipped,
  };
}

export function buildStackblitzProject(
  name: string,
  source: string,
  options?: StackblitzProjectOptions
): StackblitzProject;
export function buildStackblitzProject(
  input: PropsPlaygroundProjectInput
): PropsPlaygroundProject;
export function buildStackblitzProject(
  nameOrInput: string | PropsPlaygroundProjectInput,
  source?: string,
  options?: StackblitzProjectOptions
): StackblitzProject | PropsPlaygroundProject {
  if (typeof nameOrInput === 'string') {
    return buildDemoProject(nameOrInput, source ?? '', options ?? {});
  }
  return buildPlaygroundProject(nameOrInput);
}
