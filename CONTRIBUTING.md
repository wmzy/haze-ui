# Contributing to haze-ui

Thanks for considering a contribution! This document covers the development
environment, the commands you will need, what CI expects from a pull request,
and the conventions every component follows.

## Development environment

- **Node.js 24** (what CI runs). The toolchain floor is **22.12** — vitest 5
  has no Node 20 support at all, so `pnpm test` cannot run there. The
  published package's `engines` (`>=20`) is the consumer floor, not the
  development one.
- **pnpm 10**, pinned by `packageManager` in `package.json`: pnpm ≥ 10 and
  corepack switch to it automatically, and `pnpm/action-setup` installs
  exactly that version in CI.
- A Linux/macOS POSIX shell (scripts and Playwright tooling assume one)

```sh
git clone https://github.com/wmzy/haze-ui.git
cd haze-ui
pnpm install
pnpm start        # docs-site dev server with HMR
```

The docs site (`src/views/**`) is also the demo app — every component has a
live page there, and it doubles as the review surface for visual changes.
Runnable integrations live under `examples/` (Next.js App Router, AI SDK,
AG-UI, CopilotKit), each an independent install root — see
[examples/README.md](./examples/README.md).

## Commands

| Command | What it does |
| --- | --- |
| `pnpm start` | Docs-site dev server (HMR) |
| `pnpm test` | Unit tests, once (vitest + jsdom) |
| `pnpm test:watch` | Unit tests in watch mode |
| `pnpm test:compiler` | Full unit suite with the React Compiler enabled (CI's `react-compiler` gate) |
| `pnpm test:codemods` | jscodeshift transform suite (`scripts/codemods`) |
| `pnpm test:e2e` | Playwright e2e suite (`e2e/`) |
| `pnpm coverage` | Unit tests with V8 coverage (scoped to `src/lib/**`) |
| `pnpm lint` | ESLint with auto-fix (`src/**` and root `*.mjs`) |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm build` | Library build: JS + types + per-component CSS + `css-manifest.json` + registry + licenses |
| `pnpm build:demo` | Docs-site build to `dist/` (regenerates `src/generated/*`, `llms*.txt` and the per-route HTML shells) |
| `pnpm serve` | `vite preview` of the last build |
| `pnpm size` | size-limit budgets |
| `pnpm bench` | vitest bench (jsdom) — informational numbers for trend spotting |
| `pnpm codemod <transform> <path>` | run a jscodeshift migration ([scripts/codemods](./scripts/codemods/README.md)) |
| `pnpm commit` | lint-staged + commitizen prompt (Conventional Commits) |

Run a single unit test file:

```sh
pnpm vitest run src/lib/components/Button/Button.test.tsx
```

Run a single e2e spec:

```sh
pnpm exec playwright test popover --config e2e/playwright.config.ts
```

## What CI checks

`.github/workflows/ci.yml` has seven jobs; a red one is a blocked merge, not a
warning.

- **`build`** — `lint` → `test` → a non-blocking `pnpm audit --prod` →
  `typecheck` → `build` (including the CSS-manifest and dist-contract
  assertions) → the registry freshness check (below) → `size` → `publint` →
  `@arethetypeswrong/cli`.
- **`react-compiler`** — `pnpm test:compiler`, the whole unit suite with
  babel-plugin-react-compiler enabled.
- **`e2e`** — Playwright on Chromium, Firefox and WebKit plus the
  phone-viewport project.
- **`screen-reader`** / **`screen-reader-nvda`** — real VoiceOver (macOS) and
  NVDA (Windows) announcement contracts.
- **`coverage`** — `pnpm coverage` with 70% thresholds on `src/lib/**`.
- **`bench`** — `vitest bench`, non-blocking.

The rest of this section describes what each expects from a pull request.

### Unit tests and accessibility

- Tests are **co-located**: `ComponentName.test.tsx` sits next to
  `ComponentName.tsx` under `src/lib/components/<ComponentName>/`.
- **Every component test suite must include an axe case** asserting zero
  violations on the WCAG-tagged rules — this is a hard gate, not a
  best-effort check.
- Repo-wide contract suites also run in `pnpm test` and fail loudly:
  `data-slot-coverage`, `css-box-sizing`, `rtl`, `contrast` (OKLCH token
  contrast floors), `docs-consistency` (README / llms / registry docs match
  the sources they describe) and `dist-esm-contract` (RSC-safe module split).
  If your change trips one of them, the fix belongs in your PR.

### E2E and visual baselines

- Playwright e2e lives in `e2e/`. Engine-sensitive specs (floating collision,
  popover, dialog, dropdown menu, rtl, keyboard-critical) run on
  **Chromium, Firefox and WebKit alike**; a fourth project pins phone-viewport
  contracts (412×839, touch).
- **Pixel-locked visual baselines**: if your change intentionally alters
  appearance, re-record the affected snapshots and commit the new PNGs:

  ```sh
  pnpm exec playwright test <spec> --config e2e/playwright.config.ts --update-snapshots
  ```

  Unexplained baseline drift is treated as a regression. When re-recording,
  say so in the PR description and include a screenshot of the new render.
- **Screen-reader smoke suite** (`e2e/screen-reader.spec.ts`) runs on a macOS
  CI job with a real VoiceOver instance driven by guidepup. Locally this
  needs macOS:

  ```sh
  npx -y @guidepup/setup setup --ci && npx -y @guidepup/setup install
  pnpm exec playwright test screen-reader --config e2e/playwright.config.ts
  ```

  On Linux the suite is skipped (guidepup cannot import there) — do not
  weaken its assertions to make local runs greener.
- **NVDA smoke suite** (`e2e/screen-reader-nvda.spec.ts`) mirrors the
  VoiceOver contracts on a Windows CI job (`screen-reader-nvda`) — same
  guidepup fixture isolation, `nvdaTest` from `@guidepup/playwright`.
  Local reproduction needs Windows with the same two `@guidepup/setup`
  steps; on Linux/macOS the spec skips.

### Packaging gates

After `pnpm build`, the build job runs two packaging linters against the
packed tarball:

- `publint` — exports map vs. actually packed files (it caught a dead
  `design-tokens/*/*` pattern once).
- `@arethetypeswrong/cli --pack . --profile esm-only
  --exclude-entrypoints './styles.css'` — every entrypoint's `.d.ts` must
  resolve under Node ESM and bundler resolution. `./styles.css` is a
  side-effect subpath with no types by design; node10 cannot read exports
  maps and is out of scope for an ESM-only package. The unscoped `attw`
  package on npm is a dependency-confusion placeholder — always use
  `@arethetypeswrong/cli`.

Node-ESM resolution requires extensions on relative imports inside `.d.ts`;
the build chain appends them with `scripts/fix-dts-extensions.mjs` (after
`tsc` + `tsc-alias`). If you change the build pipeline, keep that step last
among the type-emitting steps.

### Generated files committed to the repo

`pnpm build` regenerates `registry.json` + `registry/*.json` (the shadcn
registry), `node scripts/generate-llms.mjs` regenerates `llms.txt`, and the
demo build refreshes `llms-full.txt`, `src/generated/*` and
`public/sitemap.xml`. semantic-release commits only `CHANGELOG.md`, so these
copies move only when someone commits them. Two gates keep them honest:

- `src/lib/docs-consistency.test.ts` re-renders `llms.txt` / `llms-full.txt`
  and compares, and checks the README and registry numbers against their
  sources.
- the CI build job fails when `git diff` shows changes under `registry.json`
  / `registry/` after `pnpm build`.

When a pull request changes public API, descriptions or the sidebar, run both
generators and commit the output in the same change.

### React Compiler readiness

The React Compiler analysis rules (`react-hooks/set-state-in-effect`,
`react-hooks/refs`, `react-hooks/immutability`,
`react-hooks/preserve-manual-memoization`) run at **error**: the legacy
warning backlog is gone, and `pnpm exec eslint src/lib` is expected to stay at
0 error / 0 warning. Fix real hits the React 19 way (`useMemo` derivation,
`useSyncExternalStore`, render-time state adjustment, `useEffectEvent`,
capture-cleanup observers); only false positives on pure render helpers get a
scoped `eslint-disable` with a reason. CI's `react-compiler` job additionally
runs the whole unit suite with the compiler enabled (`pnpm test:compiler`).

### Size budgets

`pnpm size` (size-limit) ratchets the brotli/gzip cost of the aggregate CSS
and per-family entry points. If your feature legitimately grows a budget,
raise it in the same PR with the measured numbers in the description.

## Component conventions

The full authoring templates (stateless, stateful, tests), the `data-slot`
vocabulary, the `ref`-as-prop contract and the hard-gate list live in
[AGENTS.md](./AGENTS.md). The short list:

- **Tokens only** — reference `var(--haze-*)`; never hardcode colors,
  spacing, radius or typography values. Color tokens are generated from
  `src/lib/tokens/palette.ts` — edit the palette, never the generated files.
- **`x-class={[base, className]}`** for class merging; `type` over
  `interface`/`enum`; `const` over `let`.
- **Native props forward** — extend
  `Omit<ComponentPropsWithoutRef<'element'>, …>` and spread `...rest`.
- **User-facing state goes through `useControl`** (`ControlOrValue<T>` props,
  via react-use-control) — never `useState` for state a parent may control.
- **`data-slot` attribute** on every rendered part — enforced by the
  coverage test.
- **A test file with an axe case** ships with every component.

### Registering a new component

A new component must be registered in five places, three of which are hard
build/test gates — CI will name the missing one:

1. the main barrel: `src/lib/index.ts`
2. the one-line blurb in `COMPONENT_DESCRIPTIONS`
   (`scripts/component-descriptions.mjs`) — the single table behind both
   `llms.txt` and the registry; the registry's CSS-family grouping derives
   from the sidebar entry below (`pnpm build` and `pnpm build:demo` gates)
3. sidebar entry: `src/views/Layout/component-groups.ts`
4. demos map + demo file: `src/views/ComponentDetail/index.tsx`
5. one-line blurb in all five docs-site packs — `src/views/i18n/{en,zh,fr,de,ja}.ts`
   (the i18n coverage test fails without them)

Then regenerate the tracked outputs (`pnpm build`, `node scripts/generate-llms.mjs`)
and update the component counts in `README.md` / `README-zh_CN.md` — the
docs-consistency test tells you the expected number. Styled components also
join the box-sizing contract (`src/lib/css-box-sizing.test.ts`) and may need a
size-limit budget bump.

### Locale strings

`LocaleProvider` packs are key-for-key complete — there is no DeepPartial
fallback for component strings. A new string must land in **all 11 packs**
(`en` in `strings.ts`, plus `zh-cn`, `ja-jp`, `de-de`, `fr-fr`, `es-es`,
`it-it`, `pt-br`, `ru-ru`, `ko-kr`, `ar-sa`); `strings.test.ts` enforces it.

## Design decisions and release policies

- Platform and architecture decisions — concurrency, animation, modern CSS,
  the AI runtime, real-browser quality gates and the **dependency policy**
  (heavy engines are optional peers; core engines are regular dependencies) —
  are recorded in [docs/architecture-decisions.md](./docs/architecture-decisions.md)
  (Chinese: [docs/architecture-decisions.zh_CN.md](./docs/architecture-decisions.zh_CN.md)).
  Read the relevant section before changing one of those areas.
- Breaking changes in a major release **must** ship a codemod — transform,
  fixtures, tests and a README row in
  [scripts/codemods](./scripts/codemods/README.md). A mechanical rename
  without an automated migration is a release blocker.
- Releases are cut by semantic-release from Conventional Commits; the stable
  docs site is redeployed from `main` right after a release by the
  `docs-stable` job in `release.yml` (a `GITHUB_TOKEN`-created release fires
  no `release` event, so `deploy.yml` cannot be triggered implicitly, and the
  `github-pages` environment only admits `main`).

## Commit and PR conventions

- **Conventional Commits** (`feat`, `fix`, `docs`, `chore`, `refactor`,
  `test`, …). `pnpm commit` runs the commitizen prompt for you.
- Keep PRs focused: one component or one concern per PR makes the visual
  baseline review meaningful.
- PR description should cover: what changed, why, which suites were
  added/updated (axe case, baselines re-recorded, budgets raised), and a
  screenshot or docs-site link for anything visual.

## Questions

Open an issue with the `feature_request` or `bug_report` template, or start
from the docs site's [Help](https://wmzy.github.io/haze-ui/help) page.
