# AGENTS.md

This file provides guidance to coding agents (Claude Code, Codex, Cursor, …) when working with code in this repository.

## Project Overview

haze-ui is a React 19 UI component library built on a "controllable state" pattern via `react-use-control`. It uses Linaria (zero-runtime CSS-in-JS) for styling and design tokens as CSS custom properties.

## Toolchain

- **Node 24** (what CI runs). The hard floor is **22.12** — vitest 5 has no Node 20 support, so `pnpm test` cannot run there. `engines.node` in package.json (`>=20`) is the published package's consumer floor, not the development one.
- **pnpm 10**, pinned by `packageManager` in package.json: pnpm ≥ 10 and corepack switch to it automatically, and `pnpm/action-setup` installs exactly that version in CI (it errors if a workflow also passes `version:` — don't add it back).
- `examples/*` are independent pnpm install roots (own lockfiles) consuming this repo through `link:../..`; see [examples/README.md](./examples/README.md).

## Commands

```bash
pnpm start          # Dev server with HMR (docs site = demo app)
pnpm test           # Unit tests, once (vitest + jsdom)
pnpm test:watch     # Unit tests in watch mode
pnpm test:compiler  # Full unit suite with babel-plugin-react-compiler on (release gate)
pnpm test:e2e       # Playwright e2e suite (e2e/)
pnpm test:codemods  # jscodeshift transform suite (node:test)
pnpm coverage       # Unit tests with V8 coverage (scoped to src/lib/**)
pnpm lint           # ESLint with auto-fix (src/** and root *.mjs)
pnpm typecheck      # tsc --noEmit
pnpm build          # Library build: JS + types + per-component CSS + css-manifest.json + registry + licenses
pnpm build:demo     # Docs-site build to dist/ (regenerates src/generated/*, llms*.txt, per-route HTML shells)
pnpm serve          # vite preview
pnpm size           # size-limit budgets
pnpm bench          # vitest bench (jsdom) — informational numbers
pnpm codemod <transform> <path>...   # run a jscodeshift migration (scripts/codemods)
pnpm commit         # lint-staged + commitizen prompt (Conventional Commits)
```

Run a single test file:

```bash
pnpm vitest run src/lib/components/Button/Button.test.tsx
```

Run a single e2e spec:

```bash
pnpm exec playwright test popover --config e2e/playwright.config.ts
```

Generated files that are committed and must stay fresh: `registry.json` + `registry/*.json` (`pnpm build`), `llms.txt` (`node scripts/generate-llms.mjs`), `llms-full.txt` and `src/generated/*` (demo build), `public/sitemap.xml` (`node scripts/generate-sitemap.mjs`). `src/lib/docs-consistency.test.ts` and the CI build job fail on stale copies — regenerate and commit them in the same change.

## Architecture

### Library vs Demo App

- **`src/lib/`** — The published library. This is the only directory that gets built and published to npm.
- Everything else under `src/` (views, components, contexts, services, util) is the demo documentation app, not part of the package.

### Component Structure

Each component lives in `src/lib/components/{ComponentName}/` with:

- `index.ts` — barrel export only, no logic
- `ComponentName.tsx` — implementation
- `ComponentName.test.tsx` — tests (co-located; never optional)

Directory name = PascalCase component name. One primary component per directory; sub-components (e.g. `Option` for `Select`) live alongside, and compound components export from the same `index.ts`.

### Design Tokens (`src/lib/tokens/`)

All visual values are CSS custom properties prefixed `--haze-{category}-{name}`. Components must never hardcode colors, spacing, or typography — always reference tokens.

Color tokens are **generated** from `src/lib/tokens/palette.ts` (primitive 12-step OKLCH scales + semantic aliases + relative-color interaction-state formulas like `oklch(from var(--haze-color-primary) calc(l - 0.045) c h)`). Edit `palette.ts` — never `colors.ts` / `registry.ts` by hand; both regenerate from the palette, and `registry.ts` + `contrast.test.ts` / `oklch.test.ts` verify the output against it.

- `palette.ts` / `oklch.ts` — source of truth: OKLCH math + palette/scale definitions
- `colors.ts` — generated `lightTheme` / `darkTheme` / `autoTheme` (zero-JS system-following, dark set re-declared inside `prefers-color-scheme: dark`) Linaria classes
- `spacing.ts` — spacing, radius, shadow tokens (the `spacing` class)
- `typography.ts` — font, size, weight tokens (the `typography` class)
- `registry.ts` — generated `TOKEN_REGISTRY` (all token definitions) and `COMPONENT_TOKENS` (per-component token mappings)

The token classes are **scoped, not global**: `--haze-space-*` exists only under the `spacing` class and `--haze-text-*` only under `typography`. Consumers must apply `lightTheme` (or `darkTheme` / `autoTheme`) **and** `spacing` **and** `typography` to their root element — any docs snippet that shows fewer is wrong.

### Key Pattern: Controllable State

The library's differentiator. Stateful components accept `ControlOrValue<T>` props (`Control<T> | T`, re-exported by the barrel) via `react-use-control`, enabling controlled and uncontrolled usage through one prop — no `defaultXxx`/`xxx` twin API.

### Vite Build Modes

Controlled by environment variables in `vite.config.mts`:

- `BUILD_LIB=true` — Library build (entry: `src/lib/index.ts`, preserveModules, externalizes peers). CSS is emitted per module (`*.wyw-in-js.css`); `scripts/split-css.mjs` then groups it into `dist/css/<component>.css` subpaths (plus `dist/css/tokens.css` and the `dist/haze-ui.css` aggregate served as `haze-ui/styles.css`).
- `BUILD_DEMO=true` — Demo site build (`pnpm build:demo`); afterwards `scripts/generate-route-shells.mjs` writes `<route>.html` per docs route so deep links are served with 200 by GitHub Pages.
- Neither — Dev server.

## Component Conventions

### Naming

| Item               | Convention                        | Example                        |
| ------------------ | --------------------------------- | ------------------------------ |
| Component file     | `PascalCase.tsx`                  | `Button.tsx`                   |
| Type alias         | `PascalCase` + descriptive suffix | `ButtonProps`, `SelectControl` |
| CSS class variable | `camelCase`                       | `const wrapper = css\`...\``   |
| Token CSS variable | `--haze-{category}-{name}`        | `--haze-color-primary`         |
| Exported constant  | `camelCase`                       | `export const buttonVariants`  |

### Props

- `type` over `interface` and `enum`. Inline props for simple components; export a named `XxxProps` when props are complex or reused.
- Extend native attributes with `Omit<ComponentPropsWithoutRef<'element'>, …>` and spread `...rest` — never block `aria-*`, `data-*` or event props.
- **`ref` is a prop** (React 19 — no `forwardRef`): `ref?: Ref<HTMLButtonElement>` lands on the focusable element (the input, the trigger button, the current tab-stop item of a roving group), never on a wrapper `<div>`. That is the channel form integration (`FormItem` → react-f0rm `focusRef`), tests and assistive tech grab. When the component keeps its own handle on the same node, merge with `mergeRefs` from `src/lib/utils/refs.ts`. Components with a richer imperative surface expose `ref?: Ref<XxxHandle>` instead — don't add one preemptively.
- Stateful props are `ControlOrValue<T>`: prop name = the semantic state (`value`, `open`, `checked`), destructured under an alias (`value: valueControl`), passed straight to `useControl(valueControl, fallback)` — no `as Control<T>` cast.

### Core / sugar split for value-holding fields

Form fields that hold a value are split in two: `XxxCore` takes plain controlled props (`checked`, `onChange`, `ref`) and holds no state — it is what `FormItem` binds. The `Xxx` sugar wraps it with `ControlOrValue` + `useControl`, forwards the ref, and adds `name`, which submits into native `FormData` through a hidden field from `src/lib/utils/native-form.tsx` — so `<form action={serverAction}>` works without a form library. Reference: `src/lib/components/Switch/`.

### Styling

- Use `css` tagged templates from `@linaria/core`; extract reusable fragments as `css` constants in the same file or in `src/lib/utils/`.
- Every component accepts `className` and merges it via `x-class={[base, className]}` (from `babel-plugin-transform-jsx-class`; handles arrays and falsy values).
- Variants are plain objects mapping names to Linaria classes — no conditional branches.

### `data-slot` (hard gate)

Every DOM-rendering part of a component's public structure carries a `data-slot` attribute — the stable styling hook consumers target instead of Linaria's hashed class names. `src/lib/data-slot-coverage.test.ts` fails when a component directory's source mentions no `data-slot` at all.

- Root element: the component's kebab-case name (`data-slot='button'`, `data-slot='otp-input'`); compound parts use their own (`tab-list`, `menu-checkbox-item`, `toast-container`).
- Generic parts draw from the shared vocabulary (`trigger`, `content`, `label`, `input`, `icon`, `header`, `footer`, `title`, `description`, `close`, `item`, `list`, `group`, `panel`, `body`, `actions`, `thumb`, `track`, `viewport`, `prefix`, `suffix`, …). Grep for an existing name before minting a synonym.
- Write it in the static-props position, **before** `{...rest}`: a consumer forwarding its own `data-slot` through rest deliberately overrides the default.
- Mark every iteration item inside the loop body. Don't mark technical nodes (measurement, spacers), decorative `svg` glyphs or third-party engine DOM (recharts / tanstack / dnd-kit internals) — but do mark haze-owned wrappers around them.
- The floating-panel shell in `src/lib/utils/floating.tsx` already carries `data-slot='content'`; overlays only mark their panel-internal parts.

### Exports

Component `index.ts` re-exports the component and its props type; `src/lib/index.ts` registers every public component. Only export what consumers need — internal helpers, compound-only sub-components and style constants stay unexported. The barrel is a public API contract.

### Code Style

- `type` over `interface`/`enum`; `const` over `let` (IIFE when a computed `const` is needed)
- Function declarations for components (`export default function Button`); no classes or OOP patterns
- Lookup objects or helper functions over conditional branches
- `import type` for type-only imports; single quotes, also in JSX (`.prettierrc`)

---

## Component Authoring Template

New components must follow this exact structure. Use `src/lib/components/Button/` or `src/lib/components/Switch/` as reference.

### Stateless component (no internal state)

```tsx
import type { ComponentPropsWithoutRef } from 'react';

import { css } from '@linaria/core';

type BadgeProps = {
  variant?: 'solid' | 'outline';
} & Omit<ComponentPropsWithoutRef<'span'>, 'color'>;

const base = css`
  display: inline-flex;
  /* ... use tokens only: var(--haze-*) */
`;

const variants = {
  solid: css`background: var(--haze-color-primary);`,
  outline: css`border: 1px solid var(--haze-color-border);`,
} as const;

export default function Badge({
  variant = 'solid',
  className,
  ...rest
}: BadgeProps) {
  return (
    <span
      data-slot='badge'
      x-class={[base, variants[variant], className]}
      {...rest}
    />
  );
}

export type { BadgeProps };
```

### Stateful component (controllable state)

Abridged from `src/lib/components/Switch/` (which splits the `<button>` into `SwitchCore` + sugar):

```tsx
import type { ComponentPropsWithoutRef, Ref } from 'react';
import type { ControlOrValue } from 'react-use-control';

import { css } from '@linaria/core';
import { useControl } from 'react-use-control';

import { NativeBooleanField } from '../../utils/native-form';

type SwitchProps = {
  checked?: ControlOrValue<boolean>;
  size?: 'sm' | 'md' | 'lg';
  /** Submits with native <form action>. */
  name?: string;
  /** React 19 ref-as-prop — lands on the focusable element. */
  ref?: Ref<HTMLButtonElement>;
} & Omit<
  ComponentPropsWithoutRef<'button'>,
  'type' | 'checked' | 'onChange' | 'name'
>;

// ... css definitions ...

export default function Switch({
  checked: checkedControl,  // alias keeps `checked` free for the derived value
  size = 'md',
  className,
  onClick,
  name,
  ref,
  ...rest
}: SwitchProps) {
  const [checked, setChecked] = useControl(checkedControl, false); // no cast

  return (
    <>
      <button
        ref={ref}
        type='button'
        role='switch'
        data-slot='switch' // static props before {...rest}
        aria-checked={checked}
        x-class={[track, checked && trackChecked, sizes[size], className]}
        onClick={(e) => {
          setChecked(!checked);
          onClick?.(e);
        }}
        {...rest}
      >
        <span data-slot='thumb' x-class={[thumb]} />
      </button>
      <NativeBooleanField name={name} type='checkbox' checked={checked} />
    </>
  );
}

export type { SwitchProps };
```

### Test template

Every component suite has an axe case — it is a release gate, not a best effort.

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import Switch from './Switch';

describe('Switch', () => {
  it('renders with correct role', () => {
    render(<Switch aria-label='Mail notifications' />);
    expect(
      screen.getByRole('switch', { name: 'Mail notifications' })
    ).toBeInTheDocument();
  });

  it('applies className', () => {
    render(<Switch className='custom' aria-label='test' />);
    expect(screen.getByRole('switch')).toHaveClass('custom');
  });

  it('toggles uncontrolled', async () => {
    const user = userEvent.setup();
    render(<Switch aria-label='test' />);
    await user.click(screen.getByRole('switch'));
    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'true');
  });

  it('has no axe violations', async () => {
    const { axe } = await import('jest-axe');
    render(<Switch aria-label='Mail notifications' />);
    const results = await axe(document.body, {
      rules: { region: { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });

  it('forwards native props', () => {
    render(<Switch disabled aria-label='test' />);
    expect(screen.getByRole('switch')).toBeDisabled();
  });
});
```

Also test the **controlled** mode for every stateful component (see `Switch.test.tsx`).

---

## Hard Gates

Suites under `pnpm test` (and the build) that fail CI — read the failure, fix the component, never the skip list:

| Gate | Requires |
| --- | --- |
| `src/lib/data-slot-coverage.test.ts` | every component directory references `data-slot` |
| `src/lib/css-box-sizing.test.ts` | box-sizing contract for every styled component |
| `src/lib/rtl.test.tsx` | RTL logical properties / mirrored semantics |
| `src/lib/tokens/contrast.test.ts` | OKLCH token contrast floors |
| `src/lib/components/LocaleProvider/strings.test.ts` | every string in all 11 library locale packs |
| `src/views/i18n/i18n.test.tsx` | docs-site strings in all five packs (`en`, `zh`, `ja`, `de`, `fr`) |
| `src/lib/dist-esm-contract.test.ts`, `src/lib/css-manifest.test.ts` | build-output contracts (run after `pnpm build`) |
| `src/lib/docs-consistency.test.ts` | README / llms / registry docs match the sources they describe |

### Registering a new component

Five places, three of them hard build/test gates:

1. the main barrel: `src/lib/index.ts`
2. the one-line blurb in `COMPONENT_DESCRIPTIONS` (`scripts/component-descriptions.mjs`) — feeds both `llms.txt` and the registry
3. sidebar entry: `src/views/Layout/component-groups.ts`
4. demos map + demo file: `src/views/ComponentDetail/index.tsx`
5. the one-line blurb in all five docs-site packs: `src/views/i18n/{en,zh,fr,de,ja}.ts`

Then regenerate the tracked outputs (`pnpm build`, `node scripts/generate-llms.mjs`), update the two README counts (the docs-consistency test tells you the number) and, for styled components, check the box-sizing contract and the size-limit budgets.

---

## Anti-Patterns

Things that will break the build, break theming, or violate the library's conventions.

### 1. Using useState for controllable state

All user-facing state must go through `useControl`. This is the library's core contract.

```tsx
// WRONG — bypasses controllable pattern
const [open, setOpen] = useState(false);

// CORRECT — accepts external control
type Props = { open?: ControlOrValue<boolean> };

function Modal({ open: openControl }: Props) {
  const [open, setOpen] = useControl(openControl, false);
}
```

`useState` is only for purely internal UI state (hover tracking) that is never exposed as a prop.

### 2. Hardcoding visual values

Components must use `--haze-*` tokens. No exceptions for "quick" values.

```tsx
// WRONG — breaks theming
css`color: #0066ff;`
css`padding: 8px;`
css`font-size: 14px;`
css`border-radius: 4px;`

// CORRECT
css`color: var(--haze-color-primary);`
css`padding: var(--haze-space-2);`
css`font-size: var(--haze-text-sm);`
css`border-radius: var(--haze-radius-md);`
```

### 3. Using interface or enum

```tsx
// WRONG
interface ButtonProps { variant: string; }
enum Status { Active, Inactive }

// CORRECT
type ButtonProps = { variant: string };
type Status = 'active' | 'inactive';
```

### 4. Using className directly instead of x-class

```tsx
// WRONG — won't merge Linaria classes correctly
<div className={`${base} ${className}`}>

// CORRECT
<div x-class={[base, className]}>
```

### 5. Omitting ...rest spread on native elements

```tsx
// WRONG — blocks native props like aria-label, data-*, onClick
export default function Badge({ variant, className }: BadgeProps) {
  return <span x-class={[base, className]} />;
}

// CORRECT — spread remaining props
export default function Badge({ variant, className, ...rest }: BadgeProps) {
  return <span data-slot='badge' x-class={[base, className]} {...rest} />;
}
```

### 6. Using let or mutable variables

```tsx
// WRONG
let count = 0;
count += 1;

// CORRECT
const count = 0;
const next = count + 1;
```

### 7. Importing useState when you mean useControl

If a component manages state that a parent might want to control, it must use `useControl`. Only use `useState` for purely internal UI state (like hover tracking) that is never exposed as a prop.

---

## Design Decisions

Why certain choices were made. Read before proposing alternatives.

### Why Linaria instead of Tailwind/CSS Modules/styled-components?

**Zero runtime.** Linaria extracts CSS at build time — no JS ships for styling. This keeps the library small and avoids style recalculation overhead. Tailwind would impose its utility class system on consumers. CSS Modules don't integrate well with design token theming. styled-components has runtime cost.

### Why x-class instead of className?

`x-class` (from babel-plugin-transform-jsx-class) handles array merging and conditional classes correctly with Linaria's extracted class names. Direct `className` string concatenation doesn't work reliably with Linaria's hashed class names.

### Why Control<T> | T instead of separate controlled/uncontrolled APIs?

Single prop, two modes. No `defaultXxx` vs `xxx` duplication. `react-use-control` handles the wiring internally — the component just calls `useControl(prop, default)` and gets `[value, setter, control]`. This is the library's primary differentiator.

### Why co-locate tests with components?

Keeps tests discoverable and close to the code they test. Moving tests to a separate `__tests__/` tree makes it easy to forget them and harder to navigate in editors.

### Why barrel exports (index.ts)?

Single import path for consumers: `import { Button, Switch } from 'haze-ui'`. The barrel re-exports from each component's file. This is a public API contract — don't add internal utilities to barrels.

### What is explicitly out of scope?

haze-ui targets modern React/CSS platforms and does not optimize for the legacy ecosystem. Don't propose:

- CJS output, React 18 polyfills, legacy-browser CSS fallbacks, or JS floating compatibility layers for old engines.
- Runtime theme objects or CSS-in-JS runtimes — styling stays zero-runtime with CSS-variable theming.
- Adding components as a goal in itself — depth (React 19 concurrency, modern CSS, AI streaming, real-browser quality) comes first.

The platform and architecture decisions behind this, including alternatives that were evaluated and rejected (e.g. `light-dark()`, typed `@property` colors, removing the legacy JS placement tier), are recorded in [docs/architecture-decisions.md](./docs/architecture-decisions.md) (Chinese: [docs/architecture-decisions.zh_CN.md](./docs/architecture-decisions.zh_CN.md)). Check the relevant section before changing those areas.
