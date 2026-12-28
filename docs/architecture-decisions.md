# haze-ui architecture decisions

Records the platform and architecture choices that have been made, the alternatives that were evaluated and rejected, and the invariants that guard them. Read the relevant section before changing one of these areas; before overturning a decision, check what it rejected and which tests guard it.

Component-level conventions (Linaria, `x-class`, controllable state, directory and test structure) live in [`AGENTS.md`](../AGENTS.md) and are not repeated here. Chinese version: [`architecture-decisions.zh_CN.md`](./architecture-decisions.zh_CN.md).

> Source: consolidated from the removed "haze-ui optimization plan" (2026-12; all three implementation waves landed). The plan's status snapshots, baseline numbers and item-by-item progress were dropped — the repository is the source of truth; only the decisions that still hold are kept.

## Positioning and hard constraints

The goal is the most advanced cutting-edge React UI library: full use of the React 19 concurrency model, modern CSS/browser primitives and AI streaming, with quality proven in real browsers. Compatibility with the legacy ecosystem is not a goal.

The following three are constraints, not todos:

- **No legacy-ecosystem compatibility**: no CJS, no React 18 polyfills, no old-browser CSS fallbacks, no JS floating-layer compatibility tier for old engines.
- **No style runtime**: no runtime theme objects or CSS-in-JS runtimes; styling stays zero-runtime CSS with CSS-variable theming.
- **Not stacking component count**: depth — React 19, modern CSS, AI streaming and real-browser quality — comes first.

## 1. React 19 concurrency model

**Adopted**

- Heavy computation chains use `useDeferredValue` so input commits before filtering/computation: `Combobox`, `TreeSelect`, `DataTable` (`src/lib/components/DataTable/use-data-table-engine.ts`).
- `VirtualList` intentionally stays synchronous — no deferred / transition: scroll-index correctness comes before yielding the main thread.
- Hidden state is dormant through `<Activity>` (effects paused, state kept): Tabs panels (`src/lib/components/Tabs/TabPanel.tsx`) and `keepMounted` Dialog / Drawer.
- Callbacks read inside effects go through `useEffectEvent` to see the latest props/state: `src/lib/hooks/useClickOutside.ts`, `src/lib/hooks/useHotkeys.ts`, `Presence`'s `onExited`, `native-dialog`'s `onShown`, `StreamingText`. floating's `setOpen` is the stable setter `useControl` returns and needs no extra sync.
- The platform floor is therefore pinned at React 19.2: `<Activity>` and `useEffectEvent` are stable exports only since 19.2, so `package.json` declares `react` / `react-dom` `^19.2.0` as peers. That peer range is the single source of the floor: the llms generators and the GettingStarted CDN import map read it from `package.json`, and `src/lib/docs-consistency.test.ts` keeps the READMEs in step. Raising the floor again means touching `package.json`, `README.md` / `README-zh_CN.md` and `examples/*`. Note that a Next.js App Router build compiles against the React canary bundled inside `next`, never the `react` in `package.json`, so the `examples/nextjs` Next major has to satisfy the floor too.
- `Button` exposes `type?: 'button' | 'submit' | 'reset'` (default still `button`), so native `<form action>` / `useActionState` work directly without a `requestSubmit` detour.

**Lint convention** (`react-hooks` React Compiler rules)

- `pnpm exec eslint src/lib` stays at 0 error / 0 warning. The Compiler analysis rules run at **error** — the legacy warning backlog is gone.
- Fix real hits the React 19 way: `useMemo` derivation, `useSyncExternalStore`, render-time state adjustment, `useEffectEvent`, capture-cleanup observers.
- Only false positives on pure render helpers are silenced, with a file- or line-scoped `eslint-disable` plus a reason.

**Guards**

- `src/lib/components/Combobox/Combobox.test.tsx`: 2000-item filter asserting that the input has committed the new query by the time results are first read (two-phase commit), converging to a single result.
- `src/lib/components/Button/Button.test.tsx`: native submit / reset.
- CI's `react-compiler` job runs `pnpm test:compiler` (the full unit suite with `HAZE_REACT_COMPILER=1`) as an independent release gate, not part of the default `pnpm test`.

## 2. Animation and gestures

**Adopted**

- Enter/exit of top-level overlays (floating, dialog, drawer, toast, bottom-sheet) is driven by `@starting-style` + `allow-discrete`; `Presence` in `src/lib/utils/presence.tsx` only holds off unmounting and handles interruption / re-entry.
- View Transitions go through `src/lib/utils/view-transition.ts` (`useViewTransitionUpdate` / `useViewTransitionFlip`): internally `flushSync` lets the snapshot see the committed new state; under reduced-motion or on engines without support the update runs directly. Consumers: Tabs panel switches, DataTable sort/filter/expand (row-level `viewTransitionName`), Toast add/remove stacking, BottomSheet and native-dialog (Dialog / Drawer).
- Chat message insertion does not use View Transitions: list state belongs to the consumer and the component never fakes a trigger; `ChatMessage`'s `@starting-style` insertion transition covers it.
- The interruptible motion primitive lives in `src/lib/utils/spring.ts` (`stepSpring` / `animateSpring`), with velocity. BottomSheet carries velocity on fast drag release and is cancellable.
- CSS scroll-driven animation is wired only to `BackToTop`: `animation-timeline: scroll()` + `animation-range`, with reduced-motion keyframes and a JS-listener fallback when `CSS.supports` says no. Carousel keeps native scroll-snap and is not taken over.

**Guards**

- `src/lib/utils/spring.test.ts` (cancellation), Tabs View Transition, BottomSheet re-entry and reduced-motion cases.
- `e2e/future.spec.ts`: overlay `allow-discrete` enter/exit, BackToTop scroll-driven, Tabs panel View Transition marker.

**Invariants**

- Regular overlay enter/exit never depends on a timeout fallback.
- View Transitions animate nothing under reduced-motion (`e2e/reduced-motion.spec.ts`).
- Gesture components share one velocity / spring / cancellation model instead of each copying animation constants.

## 3. Modern CSS platform features

**Adopted**

- Component-level container queries: DataTable, Tabs, Form, Empty, Dialog (`src/lib/utils/dialog-skin.ts`). `Toolbar`'s `responsive` is opt-in: the base state is `inline-flex` and collapses; enabling it switches to `display: flex; width: 100%` + `container-type: inline-size`, with overflowing items truncated inside the container query.
- Theme declarations emit `color-scheme` (`src/lib/tokens/palette.ts`, `src/lib/tokens/colors.ts`), so native scrollbars, native controls and platform popups follow the theme in dark mode.
- `@property` registers non-color tokens only: 3 durations + 6 radii (`src/lib/tokens/properties.ts`).
- Form and typography primitives: `field-sizing: content` (Textarea without a pinned `rows`), `:user-invalid` (`src/lib/utils/field-skin.ts`), `text-wrap: balance / pretty`.
- `Descriptions` aligns with subgrid: `grid-template-columns: subgrid` + `grid-column: span N` keeps span semantics.
- Accessibility media features: `prefers-contrast: more` (field / panel skin, Button, Descriptions), `prefers-reduced-transparency: reduce` (dialog backdrop, Upload mask), `pointer: coarse` (Button, Tabs; the grip skin already had it).

**Evaluated and not done**

- **Replacing relative-color derivation with `light-dark()`**: the theme contract is "override `--haze-color-primary` and the `*-hover` etc. interaction states re-derive through CSS relative colors" (`e2e/oklch-derivation.spec.ts`); swapping the underlying primitive changes that derivation and the theme-class override model.
- **Registering color tokens with `@property`**: registration changes when `var()` resolves and breaks the computed-value contract that themes by subtree. The reason is in the header comment of `src/lib/tokens/properties.ts`.
- **Deleting the JS tier-2 positioning**: `fallbackPlacements` / `placeFloatingPanel` / the `fallback*` classes in `src/lib/utils/floating.tsx` are only reached when the engine lacks native popover + anchor positioning (jsdom included); the modern tier-1 path never reads them. Kept because the test matrix depends on jsdom and anchor-less engines, and marked as a legacy boundary; once the browser floor includes anchor positioning the whole block can go without touching tier 1.

**Guards**

- `e2e/future.spec.ts`: `color-scheme` of the theme class, `@property` in the stylesheet, Tabs / Toolbar container queries, Descriptions subgrid alignment, Textarea `field-sizing`.
- `e2e/oklch-derivation.spec.ts`: relative-color derivation.

**Invariants**

- Layout components adapt to their container, not to viewport media queries.
- New CSS features cannot be verified in jsdom and must ship with a real-browser assertion (see section 5).

## 4. AI streaming runtime

**Problems solved**

- `StreamingText` used to clear and replay on every `text` change, so a real LLM incremental stream restarted on each appended chunk; per-character `setTimeout` on top of the network stream produced double animation.
- `ChatContainer` used a `MutationObserver({ childList, subtree })` and read `scrollHeight` synchronously, causing layout thrash under high-frequency streaming output.

**Adopted**

- `StreamingText` `mode`: `'replay'` (default — plays a fixed string from the start, restarts whenever `text` changes) and `'live'` (treats `text` as an incremental stream: keeps the displayed prefix and consumes only the new suffix; only a non-prefix replacement restarts). `streaming` is the stream lifecycle flag: while `true` the cursor stays visible and `onComplete` is deferred; in `live` mode `speed <= 0` prints immediately.
- `ChatContainer` schedules scrolling with `ResizeObserver` + rAF coalescing and falls back to `MutationObserver` without `ResizeObserver`; the `virtualized` option plugs in the dynamic-height `VirtualList` and keeps the bottom anchored.
- The `haze-ui/ai` subpath (`src/lib/ai/`): pure types + adapter functions, no transport dependency, marked RSC-safe. `HazeAiMessage` / `HazeAiPart` are the in-library message model; `fromAiSdkMessage(s)`, `fromCopilotKitMessage(s)` convert external messages into it; `applyAgUiEvent` / `fromAgUiEvent` are the AG-UI event reducer and `applyCopilotKitEvent` / `fromCopilotKitEvent` reuse it directly (CopilotKit v2 event stream compatible); `toMessageView` turns it into the view the components consume.

**Guards**

- `src/lib/components/StreamingText/StreamingText.test.tsx`: growing-text, high-frequency tokens not starving the timer, immediate / streaming lifecycle, unrelated replacement restarts; the original replay cases stay.
- `src/lib/ai/ai.test.ts`.
- Benchmarks: `src/lib/components/StreamingText/StreamingText.bench.tsx` (400 incremental tokens), `src/lib/components/ChatContainer/ChatContainer.bench.tsx` (200 messages streaming rerender), `pnpm bench`.

**Invariants**

- Real incremental token streams go straight into `StreamingText` / `ChatMessage` — no waiting for the full text, no manual replay.
- `haze-ui/ai` turns standard UIMessage / AG-UI events into component props with one adapter function and takes no transport dependency.

## 5. Quality truth: real browsers first

**Principle**

- jsdom only proves logic (unit config `css: false`). anchor positioning, `@starting-style`, container queries, View Transitions and `color-scheme` need real-browser assertions.
- Every core modern CSS feature has at least one Playwright case; new ones concentrate in `e2e/future.spec.ts` (page `/future.html`).

**Adopted**

- `e2e/interaction-perf.spec.ts`: long-task budgets for interaction paths.
- `src/lib/streaming-ssr.test.tsx`: `renderToPipeableStream` + Suspense + Activity hidden/visible streaming output with hydration without mismatch.
- Visual baselines cover interaction states: DataTable (sm density, sort + selection), virtualized long chat ChatContainer + StreamingText, Descriptions subgrid.

**Guards**

- `e2e/future.spec.ts`, `e2e/interaction-perf.spec.ts`, `e2e/__snapshots__`, `src/lib/streaming-ssr.test.tsx`, `src/lib/ssr-hydration.test.tsx`.

## 6. Dependency and distribution boundary

**Background**: heavy dependencies such as tiptap (6 packages), recharts, dnd-kit (3 packages), `libphonenumber-js` and `qrcode` would tie the core library's React / compiler / platform upgrade rhythm to third-party release schedules.

**Adopted**

- Heavy capabilities are optional peers (`peerDependenciesMeta.optional`), installed in this repo as devDependencies for tests and builds: `@tiptap/*`, `recharts`, `@dnd-kit/*`, `libphonenumber-js`, `qrcode`.
- The main package's `dependencies` are only `@tanstack/react-table`, `lucide-react`, `react-f0rm`, `react-use-control`.
- No separate companion npm packages.
- The third-party license inventory is generated at build time by `scripts/generate-licenses.mjs`.

**Invariants**

- Using only core components installs no editor / chart / DnD dependencies; Chart / RichTextEditor / DnD versions are the consumer's choice, independent of the core library's release rhythm.
- Public exports, subpaths and generated docs stay in sync: `pnpm build` regenerates the registry, design tokens and MCP docs; `src/lib/dist-esm-contract.test.ts` (including the RSC-safe closure check against `scripts/rsc-safe.mjs`) and `src/lib/css-manifest.test.ts` pass against the build output.
- size-limit budgets (`pnpm size`) are adjusted from measured values plus headroom.
