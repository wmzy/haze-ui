# Haze UI

> The React UI component library with controllable states.

English | [简体中文](./README-zh_CN.md)

[![npm](https://img.shields.io/npm/v/haze-ui)](https://www.npmjs.com/package/haze-ui)
[![downloads](https://img.shields.io/npm/dm/haze-ui.svg)](https://www.npmjs.com/package/haze-ui)
[![CI](https://github.com/wmzy/haze-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/wmzy/haze-ui/actions/workflows/ci.yml)
[![Scorecard](https://api.scorecard.dev/projects/github.com/wmzy/haze-ui/badge)](https://scorecard.dev/viewer/?uri=github.com/wmzy/haze-ui)

haze-ui is a React 19 component library styled with Linaria (zero-runtime
CSS-in-JS) against `--haze-*` design tokens: 163 components in 9 groups,
ESM-only with a tree-shakeable `preserveModules` dist, RTL by construction,
and an RSC-aware split (`'use client'` is pre-injected only on interactive
modules, so the static subset renders as React Server Components). Every
stateful component speaks the same `ControlOrValue<T>` protocol — one prop,
`checked?: Control<T> | T`, covers controlled *and* uncontrolled usage.
Only `react` and `react-dom` (v19.2+) are required peers; the core engines
(react-f0rm, TanStack Table, lucide-react) are regular dependencies and the
heavy ones (recharts, tiptap, dnd-kit, qrcode, libphonenumber-js) are
optional peers — anything your imports never reach tree-shakes away.

## Quickstart

```sh
npm i haze-ui
# or
pnpm add haze-ui
```

Load the CSS — pick one of two modes:

```jsx
// A) one full stylesheet (simplest)
import 'haze-ui/styles.css';
```

```ts
// B) the official Vite plugin injects per-component CSS automatically
//    vite.config.ts
import hazeCss from 'vite-plugin-haze-ui';

export default { plugins: [react(), hazeCss()] };
```

Install the plugin with `npm i -D vite-plugin-haze-ui`.

Then render your first component:

```jsx
import { lightTheme, spacing, typography, Button } from 'haze-ui';

export function App() {
  return (
    <main className={`${lightTheme} ${spacing} ${typography}`}>
      <Button onClick={() => console.log('haze!')}>Start</Button>
    </main>
  );
}
```

Those three classes are the whole setup: `lightTheme` carries the color
tokens, `spacing` and `typography` the spacing and type scales — components
reference all three, and the token classes are scoped (a component rendered
outside them loses its padding and font sizes). Swap in `darkTheme` for dark
mode. For a template start, [painless](https://github.com/wmzy/painless) is
a RealWorld SPA template built on haze-ui — clone it and delete what you
don't need.

Heavy features ship as optional peers so the core install stays small:
install `recharts` for `Chart`, the `@tiptap/*` packages for
`RichTextEditor`, the `@dnd-kit/*` trio for sortable components, `qrcode`
for `QRCode` and `libphonenumber-js` for `PhoneInput` only when you import
them. `react-f0rm`, `@tanstack/react-table` and `lucide-react` ship with
the core package.

Colors are generated in OKLCH with interaction states derived at runtime via
CSS relative colors, so the browser floor is Chrome/Edge 119+, Safari 16.4+
or Firefox 128+ (no HSL/hex fallbacks).

### Browser support semantics

The `browserslist` field in [package.json](./package.json) governs the **JS
API surface only**: `eslint-plugin-compat` lints every `src/**/*.{ts,tsx}`
file against those targets (`chrome >= 119`, `edge >= 119`, `safari >= 16.4`,
`firefox >= 128`), so a modern JS API below that floor fails CI rather than
shipping. **CSS is intentionally not transpiled**: OKLCH colors, CSS relative
colors, the `popover` attribute and CSS anchor positioning are emitted as-is
with no polyfills or fallbacks — the same four engines are the hard CSS floor.

## Highlights

- **React 19.2+ only, by design** — ref-as-prop, native `popover`/anchor-positioning
  overlays and the RSC-aware `'use client'` split build on React 19's shapes, and
  `<Activity>` / `useEffectEvent` pin the floor at 19.2; there is no React 18
  compatibility layer (peer range `react: ^19.2.0`).
  → [Getting started](https://wmzy.github.io/haze-ui/getting-started)
- **Accessibility as a release gate** — an axe case in every component test
  suite, Playwright e2e across Chromium/Firefox/WebKit plus a phone-viewport
  project, pixel-locked visual baselines, and a real VoiceOver smoke suite on
  macOS CI.
  → [Accessibility guide](https://wmzy.github.io/haze-ui/guides/a11y) ·
  [A11y contracts](https://wmzy.github.io/haze-ui/guides/a11y-contracts)
- **Per-component CSS** — the JS entry imports no stylesheet. Load the full
  `haze-ui/styles.css`, cherry-pick `haze-ui/css/*.css` subpaths, or let
  [vite-plugin-haze-ui](https://github.com/wmzy/vite-plugin-haze-ui) inject the right
  files per import through `haze-ui/css-manifest.json`.
  → [Getting started](https://wmzy.github.io/haze-ui/getting-started)
- **`Control<T> | T` controllable state** — one state prop per component,
  powered by [react-use-control](https://github.com/wmzy/react-use-control);
  no `defaultXxx`/`xxx` dual API to keep in sync.
  → [Getting started](https://wmzy.github.io/haze-ui/getting-started)
- **Curated icons, zero cost** — `haze-ui/icons` re-exports the ~100 most
  common [lucide-react](https://lucide.dev) glyphs to pair with the `Icon`
  component, plus the matching `hazeIconSize` scale; `lucide-react` is a
  regular dependency with `sideEffects: false`, so unused icons — or the
  whole set — tree-shake away.
- **AI / chat component family** — `ChatContainer`, `ChatMessage`,
  `StreamingText`, `ToolCallCard`, `ThinkingIndicator` and `ChatInput` cover
  the agent chat surface; `Plan`, `Queue`, `InlineCitation` and the
  collapsible `StepTimeline` trace rows cover the agentic-UI patterns.
  `StreamingText mode="live"` consumes incremental token streams without resetting,
  `ChatContainer` exposes an optional dynamic-height `VirtualList` path, and
  `haze-ui/ai` ships dependency-free message-part contracts plus AI SDK / AG-UI /
  CopilotKit mappers.
  → [AI showcase](https://wmzy.github.io/haze-ui/ai-showcase) ·
  [Recipes](https://wmzy.github.io/haze-ui/recipes)
- **Modern platform primitives** — View Transitions (`viewTransition` on Tabs,
  ImagePreview, DataTable, Toast and overlay shells), `@starting-style` +
  `allow-discrete` overlay transitions, CSS scroll-driven `BackToTop`,
  container-query layouts (opt-in `Toolbar responsive`, DataTable, Tabs, Form,
  Empty, Dialog), `subgrid` Descriptions, `color-scheme`, typed `@property`
  tokens, `field-sizing`, `:user-invalid` and contrast/reduced-transparency
  media policies. React 19 `<Activity>` keeps dormant Dialog/Drawer/Tab content
  mounted with paused effects.
- **React Compiler verified** — the whole suite runs green with
  babel-plugin-react-compiler enabled (`pnpm test:compiler`): auto-memoization
  is part of the release gate, not a hope.
- **Runtime benchmarks** — `pnpm bench` (vitest bench, jsdom) measures pure
  JS-side costs of the heaviest components — 1000-row DataTable render and
  sort flips, a 5000-item VirtualList scroll window, and Select panel
  open/close cycles. Informational numbers for trend spotting; CI runs the
  job non-blocking.
- **Codemod upgrade toolchain** — `pnpm codemod <transform> <path>` runs the
  jscodeshift-powered migrations in [scripts/codemods](./scripts/codemods);
  every future major ships a codemod for its breaking changes.
- **Native-form ready** — value-holding components (Select, Switch, Rating,
  Slider, TagInput, OTPInput, Segmented, ColorPicker, RichTextEditor) accept
  a `name` and submit into `FormData`, so `<form action={serverAction}>`
  works without a form library; react-f0rm integration stays first-class.
- **Multi-calendar date layer** — Gregorian plus six built-in adapters
  (Hijri Umm al-Qura, Persian, Hebrew, Japanese era, Buddhist, Ethiopic):
  integer-arithmetic implementations cross-verified against full-ICU `Intl`
  oracles. Pass one to `Calendar`/`Datepicker`/`DateRangePicker`/`DateTimePicker`
  via `adapter={persianAdapter}` (also configurable through `ConfigProvider`);
  date values stay ISO Gregorian strings while month/quarter/year pickers
  serialize in the active calendar's numbering.
  → [Components](https://wmzy.github.io/haze-ui/components)
- **OKLCH tokens with W3C DTF export** — hover/active/focus-ring colors
  re-derive at runtime from CSS relative-color formulas, and the whole token
  registry exports to the W3C Design Tokens format for Figma / Tokens Studio.
  → [Tokens](https://wmzy.github.io/haze-ui/tokens) ·
  [Theme editor](https://wmzy.github.io/haze-ui/theme-editor)

## Ecosystem

| Resource | Link |
| --- | --- |
| Documentation | <https://wmzy.github.io/haze-ui/> |
| Getting started | <https://wmzy.github.io/haze-ui/getting-started> |
| Migration guide (AntD / shadcn) | <https://wmzy.github.io/haze-ui/guides/migration> |
| llms.txt / full API for AI readers | <https://wmzy.github.io/haze-ui/llms.txt> |
| MCP server — ships as a bin of this package (`npx haze-ui-mcp`) | <https://wmzy.github.io/haze-ui/help> · [mcp/README.md](./mcp/README.md) |
| Theme CLI — ships as a bin of this package (`npx haze-ui-theme --primary <hex>`) | generates the full brand token set (light + dark classes) from one seed color |
| Examples — Next.js App Router, AI SDK, AG-UI, CopilotKit | [examples/README.md](./examples/README.md) |
| shadcn registry | [registry/README.md](./registry/README.md) — `pnpm dlx shadcn@latest add wmzy/haze-ui/button` |
| painless (RealWorld SPA template) | <https://github.com/wmzy/painless> — GitHub |
| vite-plugin-haze-ui (CSS auto-injection) | <https://www.npmjs.com/package/vite-plugin-haze-ui> — npm |

Every styled export is also installable through the shadcn CLI as a thin
wrapper over the npm package — see [registry/README.md](./registry/README.md).

## Release channels

| Channel | Install | Version shape | Who it's for |
| --- | --- | --- | --- |
| stable (`latest`) | `npm i haze-ui` | `1.34.1` | Production. Cut from `main` by semantic-release whenever a relevant commit (feat/fix/perf…) lands. |
| beta | `npm i haze-ui@beta` | `1.35.0-beta.1` | Trying upcoming changes early. Cut from the `beta` branch through semantic-release's prerelease flow — same commit analysis, changelog and GitHub Release as stable, published to the `beta` dist-tag so `latest` never moves. |
| canary | `npm i haze-ui@canary` | `0.0.0-canary.a1b2c3d4.123` | Verifying a fix against one exact commit. Manually dispatched from any ref, stamped with the commit SHA + run number, and fully bypasses semantic-release — no commit analysis, no changelog, no git tag. |

Beta vs canary in one line: **beta** is an ordered prerelease line (`x.y.z-beta.n`) that graduates to stable when its commits merge into `main`; **canary** is a disposable per-commit snapshot (`0.0.0-canary.<sha>.<run>`) that the next dispatch supersedes and nothing ever promotes.

## Community

- 🐛 [Report a bug](https://github.com/wmzy/haze-ui/issues/new?template=bug_report.yml)
- ✨ [Request a feature](https://github.com/wmzy/haze-ui/issues/new?template=feature_request.yml)
- 📖 [Contribute to the project](./CONTRIBUTING.md)
- 🔒 [Security policy](./SECURITY.md)
- 🤝 [Code of Conduct](./CODE_OF_CONDUCT.md)
- 💬 [Discussions & Q&A](https://github.com/wmzy/haze-ui/discussions)

**Building with haze-ui?** We would love to feature you. Open an issue
titled `used by: <your project>` with the project name, a link and (optionally)
a logo, and it will be added to this README.

## License

[MIT](https://choosealicense.com/licenses/mit/)
