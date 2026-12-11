# CLAUDE.md

Guidance for Claude Code and every other agent working in this repo.

## Commands

```bash
bun dev              # Development server
portless             # The same, at https://lab.lenysauzet.localhost
bun run build        # Production build
bun lint             # ESLint (eslint-config-next)
bun run type-check   # Route types (next typegen), then tsc --noEmit
bun run test         # Vitest, single run
```

`bun test` runs Bun's own runner and will **not** work. Always `bun run test`.

## Verification gate

Before claiming anything is done, run what CI runs and paste the output:

```bash
bun lint && bun run type-check && bun run test && bun run build
```

## Branch workflow

One topic per branch, PR into `main`, squash-merge, delete the branch. Never commit
straight to `main`, never stack branches. Design specs and plans are never committed.

## Writing style

Code, comments and file names in **English**. **Comments are the exception**: only where
a plausible fix would reintroduce a bug, in one short line. Never use an em dash. Single
quotes; never run `prettier` on a directory.

## Architecture

A **Bun workspaces monorepo** around one **Next.js 16 App Router** app at the root. This
Next.js has breaking changes from what you know: read `node_modules/next/dist/docs/`
before using an API. Turbopack compiles workspace packages itself: no `transpilePackages`.

- **`packages/kit`** (`@lab/kit`) is the contract every experiment is written against.
  It ships TypeScript source and **depends on nothing**, three.js least of all: an
  experiment creates its own renderer, so each one pins its own version and a kit change
  never upgrades them.
- **`experiments/<slug>/`** is one workspace package per experiment, with its own
  `package.json`. An experiment never imports another one, only `@lab/kit`.

### The contract

| File | What it declares |
|---|---|
| `meta.ts` | `defineExperiment`: title, summary, description, date, collection, stack, `needs` (gpu, mobile, pointer, audio), `controls`, `stage.tone`, links, credits, `draft` |
| `params.ts` | `defineParams`: `slider`, `color`, `select`, `toggle`, `vector2`, `button`, `group`, and presets |
| `experiment.ts` | `defineMount`: renders into a canvas, returns `frame`, `resize`, `dispose` |
| `Experiment.tsx` | Or a React component, for React Three Fiber and interface pieces |

- **Param keys are unique across groups**: values are one flat object, and the URL writes
  them by name.
- **A value is always normalised**: sliders clamp and snap to their step, an unreadable
  value is dropped. `defineParams` throws on a bad default or preset, so a mistake shows
  at the first render, not in a visitor's URL.
- **The URL holds only what differs** from the defaults, or from `?preset=` when one is
  named.
- **The store tells a listener only about its own key**, so a slider drives a uniform
  without rendering React.
- **`stage.tone`** decides whether the controls drawn straight on the scene are light or
  dark: fixed, `'theme'`, or read from the values when a param changes the background.

## Testing

Vitest, colocated as `name.test.ts`. Logic worth testing lives in pure modules. Prove a
test by breaking the code it guards.
