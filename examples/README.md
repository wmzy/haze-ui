# haze-ui examples

Runnable integrations, each an **independent pnpm install root** that consumes
the library through `link:../..`. They all need the library built first —
they consume `dist/`, not `src/`:

```bash
cd <repo root>
pnpm install && pnpm build      # once per library change

cd examples/<name>
pnpm install
pnpm dev
```

| Example | Stack | What it shows | Run |
| --- | --- | --- | --- |
| [`nextjs`](./nextjs) | Next.js 16 App Router (Turbopack and webpack) | RSC consumption, full-bundle vs per-component CSS, real server actions against haze-ui forms | `pnpm dev` → http://localhost:3000 |
| [`ai-sdk-recipe`](./ai-sdk-recipe) | Vite + React 19 | Vercel AI SDK `useChat` streaming into the chat components; `/api/chat` mounted by a Vite plugin | `pnpm dev` → http://localhost:5173 |
| [`ag-ui-recipe`](./ag-ui-recipe) | Vite + React 19 | an AG-UI client event stream (`MockAgent`, no backend) into `StepTimeline` / `ToolCallCard` / `ApprovalCard` | `pnpm dev` → http://localhost:5173 |
| [`copilotkit-recipe`](./copilotkit-recipe) | Vite + React 19 + a Node runtime | CopilotKit v2 driving the *controlled app itself* (`useAgentContext` / `useFrontendTool` through `useControl`) | two processes: `pnpm dev:runtime` (:8200) + `pnpm dev` (:5173) |

`.github/workflows/examples.yml` builds all four weekly as an anti-rot gate.

## How the three AI recipes relate

| | ai-sdk-recipe | ag-ui-recipe | copilotkit-recipe |
| --- | --- | --- | --- |
| what the SDK provides | chat transport (`useChat`) | agent event stream | in-app copilot framework: provider + chat UI + agent↔UI bridge |
| haze-ui's role | renders the chat (`ChatMessage`, `ToolCallCard`, …) | renders telemetry | the **controlled app itself**; CopilotKit brings its own chat UI |
| server | Vite middleware in `vite.config.ts` (one process) | none (browser mock) | separate Node runtime server (`server.ts`, two processes) |
| state direction | SDK → UI | agent events → UI | **bidirectional**: UI → agent (`useAgentContext`) and agent → UI (`useFrontendTool`) |

## Shared wiring notes

These apply to every example and are not repeated in each README:

- **`haze-ui` is linked with `link:../..`** — a live symlink to the repository
  root. Re-running `pnpm build` in the repo root immediately changes what the
  example serves (`dist/` must exist); no reinstall is needed.
- **The comment-only `pnpm-workspace.yaml` in each example makes it an
  isolated install root.** Without it, `pnpm install` walks up and silently
  installs the repository root (verified with pnpm 11). pnpm's supply-chain
  age gate may append a `minimumReleaseAgeExclude` block to that file when a
  freshly published dependency is resolved — the repository root's own
  `pnpm-workspace.yaml` uses the same pattern; keep those entries.
- **Vite recipes: `resolve.dedupe: ['react', 'react-dom']` in
  `vite.config.ts` is load bearing.** Because `haze-ui` resolves through the
  repo root's `node_modules`, its peer deps would otherwise bind the root's
  react copy and produce two React instances.
- **Styling model.** `app.css` is plain consumer CSS referencing `--haze-*`
  tokens — the intended consumer styling model: import `haze-ui/styles.css`,
  apply the `lightTheme` / `spacing` / `typography` classes to the root
  element, and style against tokens.
- **Examples must import `useControl` / `Control` / `ControlOrValue` from the
  `haze-ui` barrel, never declare `react-use-control` themselves.** Its
  `Control` type is branded by a `unique symbol`: two physical copies of the
  package (the root's and an example's) carry different symbols, and tsc
  rejects one side's `Control<T>` where the other expects it.
