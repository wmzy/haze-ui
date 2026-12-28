import{b as e,dt as t,i as n,t as r}from"./index-Ox7Hn0RX.js";import{t as i}from"./Segmented-DVw_QX3P.js";import{o as a}from"./version-info-Dm-d2M4I.js";import{a as o,r as s,s as c}from"./styles-DBn9Gwwz.js";var l={"@dnd-kit/core":`^6.3.1`,"@dnd-kit/sortable":`^10.0.0`,"@dnd-kit/utilities":`^3.2.2`,"@tiptap/core":`^3.35.2`,"@tiptap/extension-link":`^3.35.2`,"@tiptap/extension-placeholder":`^3.35.2`,"@tiptap/pm":`^3.35.2`,"@tiptap/react":`^3.35.2`,"@tiptap/starter-kit":`^3.35.2`,"libphonenumber-js":`^1.13.18`,qrcode:`^1.5.4`,react:`^19.2.0`,"react-dom":`^19.2.0`,recharts:`^3.11.3`},u=t(),d=l.react.replace(/^[~^]/,``),f=/^v?\d+\.\d+\.\d+(?:[-+][\w.-]+)?$/.test(a.version)?a.version.replace(/^v/,``):`latest`,p=[{value:`vite`,label:`Vite`},{value:`next`,label:`Next.js`}],m=`haze-index__codeBlock`,h=`haze-index__inlineCode`,g=`haze-index__paragraph`,_=`haze-index__stepList`,v=`haze-index__note`,y=`haze-index__frameworkPanel`;function b(){let{t}=n(),a=t.gettingStarted,[l,,b]=e(void 0,`vite`);return(0,u.jsxs)(`div`,{className:o,children:[(0,u.jsx)(`h1`,{children:a.title}),(0,u.jsx)(`p`,{className:s,children:a.intro}),(0,u.jsxs)(`div`,{className:c,children:[(0,u.jsx)(`h2`,{children:a.installation.title}),(0,u.jsx)(`p`,{className:g,children:(0,u.jsx)(r,{text:a.installation.peers,codeClass:h})}),(0,u.jsx)(`pre`,{className:m,children:`npm install haze-ui @linaria/core`}),(0,u.jsx)(`p`,{className:g,children:a.installation.orOtherManagers}),(0,u.jsx)(`pre`,{className:m,children:`# pnpm
pnpm add haze-ui @linaria/core
# yarn
yarn add haze-ui @linaria/core`})]}),(0,u.jsxs)(`div`,{className:c,children:[(0,u.jsx)(`h2`,{children:a.frameworks.title}),(0,u.jsx)(`p`,{className:g,children:(0,u.jsx)(r,{text:a.frameworks.intro,codeClass:h})}),(0,u.jsx)(i,{options:[...p],value:b,"aria-label":a.frameworks.switchLabel}),l===`vite`?(0,u.jsxs)(`div`,{className:y,children:[(0,u.jsx)(`p`,{className:g,children:a.frameworks.vite.lead}),(0,u.jsx)(`pre`,{className:m,children:`npm create vite@latest my-app -- --template react-ts
cd my-app
npm i haze-ui @linaria/core`}),(0,u.jsx)(`p`,{className:g,children:(0,u.jsx)(r,{text:a.frameworks.vite.modeA,codeClass:h})}),(0,u.jsx)(`pre`,{className:m,children:`// src/main.tsx — mode A: one full stylesheet (simplest)
import 'haze-ui/styles.css';`}),(0,u.jsx)(`p`,{className:g,children:(0,u.jsx)(r,{text:a.frameworks.vite.modeB,codeClass:h})}),(0,u.jsx)(`pre`,{className:m,children:`// vite.config.ts — mode B: the plugin injects per-component CSS
import react from '@vitejs/plugin-react';
import hazeCss from 'vite-plugin-haze-ui';
export default {
  plugins: [react(), hazeCss()],
};`}),(0,u.jsx)(`div`,{className:v,children:(0,u.jsx)(r,{text:a.frameworks.vite.pluginNote,codeClass:h})})]}):(0,u.jsxs)(`div`,{className:y,children:[(0,u.jsx)(`p`,{className:g,children:a.frameworks.next.lead}),(0,u.jsx)(`pre`,{className:m,children:`npx create-next-app@latest my-app --app --ts
cd my-app
npm i haze-ui @linaria/core`}),(0,u.jsx)(`p`,{className:g,children:(0,u.jsx)(r,{text:a.frameworks.next.modeA,codeClass:h})}),(0,u.jsx)(`pre`,{className:m,children:`// app/layout.tsx — mode A: one full stylesheet (simplest)
import 'haze-ui/styles.css';`}),(0,u.jsx)(`p`,{className:g,children:(0,u.jsx)(r,{text:a.frameworks.next.modeB,codeClass:h})}),(0,u.jsx)(`pre`,{className:m,children:`// app/layout.tsx — mode B: tokens once + each component family
import 'haze-ui/css/tokens.css';
import 'haze-ui/css/button.css'; // OTPInput -> 'haze-ui/css/otp-input.css'`}),(0,u.jsx)(`div`,{className:v,children:(0,u.jsx)(r,{text:a.frameworks.next.note,codeClass:h})})]})]}),(0,u.jsxs)(`div`,{className:c,children:[(0,u.jsx)(`h2`,{children:a.otherBundlers.title}),(0,u.jsx)(`p`,{className:g,children:(0,u.jsx)(r,{text:a.otherBundlers.lead,codeClass:h})}),(0,u.jsx)(`pre`,{className:m,children:`// entry module — no plugin to install, the CSS ships as plain files
import 'haze-ui/styles.css';
// or per-component (the same files the Vite plugin would inject):
// import 'haze-ui/css/tokens.css';
// import 'haze-ui/css/button.css';`}),(0,u.jsx)(`p`,{className:g,children:(0,u.jsx)(r,{text:a.otherBundlers.configLead,codeClass:h})}),(0,u.jsx)(`pre`,{className:m,children:`// webpack.config.js — webpack 5, css-loader + a style injector
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
module.exports = {
  module: {
    rules: [
      {
        test: /\\.css$/,
        // style-loader instead of MiniCssExtractPlugin also works in dev
        use: [MiniCssExtractPlugin.loader, 'css-loader'],
      },
    ],
  },
  plugins: [new MiniCssExtractPlugin()],
};`}),(0,u.jsx)(`div`,{className:v,children:(0,u.jsx)(r,{text:a.otherBundlers.sideEffectsNote,codeClass:h})}),(0,u.jsx)(`div`,{className:v,children:(0,u.jsx)(r,{text:a.otherBundlers.rspackNote,codeClass:h})})]}),(0,u.jsxs)(`div`,{className:c,children:[(0,u.jsx)(`h2`,{children:a.setup.title}),(0,u.jsxs)(`ol`,{className:_,children:[(0,u.jsxs)(`li`,{children:[(0,u.jsx)(r,{text:a.setup.steps[0]?.lead??[],codeClass:h}),(0,u.jsx)(`pre`,{className:m,children:`// full bundle (~12kB gzipped)
import 'haze-ui/styles.css';
// or per-component: tokens once + each component's css
import 'haze-ui/css/tokens.css';
import 'haze-ui/css/button.css'; // OTPInput -> 'haze-ui/css/otp-input.css'`})]}),(0,u.jsxs)(`li`,{children:[(0,u.jsx)(r,{text:a.setup.steps[1]?.lead??[],codeClass:h}),(0,u.jsx)(`pre`,{className:m,children:`import { lightTheme, spacing, typography } from 'haze-ui';
function App() {
  return (
    <div className={\`\${lightTheme} \${spacing} \${typography}\`}>
      {/* your app */}
    </div>
  );
}`})]}),(0,u.jsxs)(`li`,{children:[(0,u.jsx)(r,{text:a.setup.steps[2]?.lead??[],codeClass:h}),(0,u.jsx)(`pre`,{className:m,children:`import { Button, Input, Card } from 'haze-ui';
function LoginForm() {
  return (
    <Card>
      <Input placeholder="Email" />
      <Input placeholder="Password" />
      <Button>Sign In</Button>
    </Card>
  );
}`})]})]})]}),(0,u.jsxs)(`div`,{className:c,children:[(0,u.jsx)(`h2`,{children:a.theming.title}),(0,u.jsx)(`p`,{className:g,children:a.theming.tokensPara}),(0,u.jsx)(`pre`,{className:m,children:`import { lightTheme, darkTheme } from 'haze-ui';
// Apply to any container
<div className={darkTheme}>
  <Button>Dark Mode Button</Button>
</div>`}),(0,u.jsx)(`p`,{className:g,children:a.theming.overridePara}),(0,u.jsx)(`pre`,{className:m,children:`/* Custom brand color */
.my-theme {
  --haze-color-primary: #8b5cf6;
  --haze-color-primary-hover: #7c3aed;
  --haze-color-primary-active: #6d28d9;
}`}),(0,u.jsx)(`div`,{className:v,children:(0,u.jsx)(r,{text:a.theming.prefixNote,codeClass:h})}),(0,u.jsx)(`p`,{className:g,children:(0,u.jsx)(r,{text:a.theming.dtfPara,codeClass:h})}),(0,u.jsx)(`pre`,{className:m,children:`import lightTokens from 'haze-ui/design-tokens/light.json';
// lightTokens.haze.color.primary.$value -> 'oklch(0.563 0.241 260.8)'
// lightTokens.haze.radius.md.$value -> '6px'
// dark mode: 'haze-ui/design-tokens/dark.json'`}),(0,u.jsx)(`div`,{className:v,children:a.theming.dtfNote})]}),(0,u.jsxs)(`div`,{className:c,children:[(0,u.jsx)(`h2`,{children:a.tailwind.title}),(0,u.jsx)(`p`,{className:g,children:(0,u.jsx)(r,{text:a.tailwind.intro,codeClass:h})}),(0,u.jsx)(`pre`,{className:m,children:`/* app/globals.css */
@import 'tailwindcss';
/* 'inline' makes every utility carry the var() reference itself, so each
   token resolves on the element inside your themed subtree */
@theme inline {
  --color-primary: var(--haze-color-primary);
  --color-primary-hover: var(--haze-color-primary-hover);
  --color-bg: var(--haze-color-bg);
  --color-bg-muted: var(--haze-color-bg-muted);
  --color-text: var(--haze-color-text);
  --color-border: var(--haze-color-border);
}`}),(0,u.jsx)(`pre`,{className:m,children:`<div className={lightTheme}>
  <p className="bg-primary px-4 py-2 rounded-md">
    Tailwind utilities, Haze UI tokens
  </p>
</div>`}),(0,u.jsx)(`div`,{className:v,children:(0,u.jsx)(r,{text:a.tailwind.inlineNote,codeClass:h})}),(0,u.jsx)(`p`,{className:g,children:(0,u.jsx)(r,{text:a.tailwind.cascadePara,codeClass:h})}),(0,u.jsx)(`p`,{className:g,children:(0,u.jsx)(r,{text:a.tailwind.preflightPara,codeClass:h})})]}),(0,u.jsxs)(`div`,{className:c,children:[(0,u.jsx)(`h2`,{children:a.controlled.title}),(0,u.jsx)(`p`,{className:g,children:(0,u.jsx)(r,{text:a.controlled.intro,codeClass:h})}),(0,u.jsx)(`pre`,{className:m,children:`import { Input } from 'haze-ui';
import { useControl } from 'react-use-control';
function SearchBox() {
  const [value, setValue, valueCtrl] = useControl(undefined, '');
  return (
    <>
      <Input value={valueCtrl} placeholder="Search..." />
      <p>You typed: {value}</p>
    </>
  );
}`}),(0,u.jsx)(`p`,{className:g,children:(0,u.jsx)(r,{text:a.controlled.outro,codeClass:h})})]}),(0,u.jsxs)(`div`,{className:c,children:[(0,u.jsx)(`h2`,{children:a.ssr.title}),(0,u.jsx)(`p`,{className:g,children:(0,u.jsx)(r,{text:a.ssr.enforcedPara,codeClass:h})}),(0,u.jsx)(`p`,{className:g,children:(0,u.jsx)(r,{text:a.ssr.boundaryPara,codeClass:h})}),(0,u.jsx)(`p`,{className:g,children:(0,u.jsx)(r,{text:a.ssr.loadPara,codeClass:h})}),(0,u.jsx)(`pre`,{className:m,children:`// app/layout.tsx
import type { Metadata } from 'next';
import { lightTheme, spacing, typography } from 'haze-ui/tokens';
import 'haze-ui/styles.css';
// or per-component: 'haze-ui/css/tokens.css' + 'haze-ui/css/button.css' + ...

export const metadata: Metadata = {
  title: 'My App',
  description: 'Built with Haze UI',
};
export default function RootLayout({
  children,
}: Readonly<{children: React.ReactNode}>) {
  return (
    <html lang="en">
      <body className={\`\${lightTheme} \${spacing} \${typography}\`}>
        {children}
      </body>
    </html>
  );
}`}),(0,u.jsx)(`pre`,{className:m,children:`// app/page.tsx
'use client';
import { Button, ToastContainer, useToast } from 'haze-ui';
export default function Page() {
  const toast = useToast();
  return (
    <ToastContainer>
      <Button onClick={() => toast('Saved', {variant: 'success'})}>
        Save
      </Button>
    </ToastContainer>
  );
}`}),(0,u.jsx)(`div`,{className:v,children:(0,u.jsx)(r,{text:a.ssr.note,codeClass:h})})]}),(0,u.jsxs)(`div`,{className:c,children:[(0,u.jsx)(`h2`,{children:a.testing.title}),(0,u.jsx)(`p`,{className:g,children:(0,u.jsx)(r,{text:a.testing.jestLead,codeClass:h})}),(0,u.jsx)(`pre`,{className:m,children:`pnpm add -D jest jest-environment-jsdom babel-jest \\
  @babel/preset-env @babel/preset-react \\
  @testing-library/react @testing-library/user-event`}),(0,u.jsx)(`pre`,{className:m,children:`// babel.config.cjs — ".cjs" because Vite scaffolds set "type": "module"
module.exports = {
  presets: [
    ['@babel/preset-env', { targets: { node: 'current' } }],
    ['@babel/preset-react', { runtime: 'automatic' }],
  ],
};`}),(0,u.jsx)(`pre`,{className:m,children:`// style-mock.js — moduleNameMapper target for CSS imports
module.exports = {};`}),(0,u.jsx)(`pre`,{className:m,children:`// jest.config.cjs — verified against a real throwaway Jest consumer
// ESM-only packages that must pass through Babel. pnpm stores packages at
// node_modules/.pnpm/<name>@<ver>/node_modules/<name>/ (scope '/' -> '+'),
// npm/yarn use node_modules/<name>/ — allow-list both shapes.
const esmOnly = ['haze-ui', 'react-use-control']; // exact names
const esmScopes = ['@tanstack']; // react-table pulls table-core + store, all ESM
const pnpmStore = [
  ...esmOnly.map((n) => n.replace('/', '\\\\+')),
  ...esmScopes.map((s) => s.replace('/', '\\\\+') + '[^/]*'),
].join('|');
const flat = [
  ...esmOnly,
  ...esmScopes.map((s) => s + '/[^/]*'),
].join('|');
module.exports = {
  testEnvironment: 'jsdom',
  moduleNameMapper: {
    '\\\\.css$': '<rootDir>/style-mock.js',
  },
  transformIgnorePatterns: [
    'node_modules/(?!(?:\\\\.pnpm/(?:' + pnpmStore + ')@|(?:' + flat + ')/))',
  ],
};`}),(0,u.jsx)(`p`,{className:g,children:(0,u.jsx)(r,{text:a.testing.allowNote,codeClass:h})}),(0,u.jsx)(`pre`,{className:m,children:`// haze-ui.test.js — the styles.css import exercises the mapper stub
import 'haze-ui/styles.css';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button, Switch } from 'haze-ui';
test('Button renders children into a native button', () => {
  render(<Button>Save changes</Button>);
  expect(screen.getByRole('button', { name: 'Save changes' })).toBeTruthy();
});
test('Switch toggles aria-checked on click', async () => {
  const user = userEvent.setup();
  render(<Switch aria-label='Dark mode' />);
  const sw = screen.getByRole('switch', { name: 'Dark mode' });
  expect(sw.getAttribute('aria-checked')).toBe('false');
  await user.click(sw);
  expect(sw.getAttribute('aria-checked')).toBe('true');
});`}),(0,u.jsx)(`p`,{className:g,children:(0,u.jsx)(r,{text:a.testing.vitestPara,codeClass:h})})]}),(0,u.jsxs)(`div`,{className:c,children:[(0,u.jsx)(`h2`,{children:a.typescript.title}),(0,u.jsx)(`p`,{className:g,children:(0,u.jsx)(r,{text:a.typescript.para,codeClass:h})}),(0,u.jsx)(`pre`,{className:m,children:`import type { ButtonProps, InputProps } from 'haze-ui';`})]}),(0,u.jsxs)(`div`,{className:c,children:[(0,u.jsx)(`h2`,{children:a.browser.title}),(0,u.jsx)(`p`,{className:g,children:(0,u.jsx)(r,{text:a.browser.para,codeClass:h})}),(0,u.jsx)(`ul`,{className:_,children:a.browser.browsers.map(e=>(0,u.jsx)(`li`,{children:e},e))})]}),(0,u.jsxs)(`div`,{className:c,children:[(0,u.jsx)(`h2`,{children:a.cdn.title}),(0,u.jsx)(`p`,{className:g,children:(0,u.jsx)(r,{text:a.cdn.para,codeClass:h})}),(0,u.jsx)(`pre`,{className:m,children:`<!doctype html>
<html>
  <head>
    <!-- tokens + styles: one stylesheet, pinned to the docs build's version -->
    <link rel="stylesheet" href="https://unpkg.com/haze-ui@${f}/styles.css" />
    <!-- components: esm.sh, with React kept external to the import map -->
    <script type="importmap">
      {
        "imports": {
          "react": "https://esm.sh/react@${d}",
          "react-dom/client": "https://esm.sh/react-dom@${d}/client",
          "haze-ui": "https://esm.sh/haze-ui@${f}?external=react,react-dom"
        }
      }
    <\/script>
  </head>
  <body>
    <div id="root"></div>
    <script type="module">
      import { createRoot } from 'react-dom/client';
      import { lightTheme, spacing, typography, Button } from 'haze-ui';
      createRoot(document.getElementById('root')).render(
        <main className={\`\${lightTheme} \${spacing} \${typography}\`}>
          <Button>haze!</Button>
        </main>
      );
    <\/script>
  </body>
</html>`}),(0,u.jsx)(`div`,{className:v,children:(0,u.jsx)(r,{text:a.cdn.note,codeClass:h,values:{version:f}})})]})]})}export{b as default};