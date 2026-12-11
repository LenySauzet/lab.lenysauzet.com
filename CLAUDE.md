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
- **`packages/specimen`** is the placeholder scene (a shape under a camera that follows
  the pointer, depth of field, bloom, animated grain) shared by the stand-in experiments
  and the home page, until real ones replace them.
- **`experiments/<slug>/`** is one workspace package per experiment, with its own
  `package.json`. An experiment never imports another one, only `@lab/kit`.

### The contract

| File | What it declares |
|---|---|
| `meta.ts` | `defineExperiment`: title, summary, description, date, collection, stack, `needs` (gpu, mobile, pointer, audio), `controls`, `stage.tone`, links, credits, `draft` |
| `params.ts` | `defineParams`: `slider`, `color`, `select`, `toggle`, `vector2`, `button`, `group`, and presets |
| `experiment.ts` | `defineMount`: renders into a canvas, returns `frame`, `resize`, `dispose` and the `engine` it runs on |

- **Param keys are unique across groups**: values are one flat object, and the URL writes
  them by name.
- **A value is always normalised**: sliders clamp and snap to their step, an unreadable
  value is dropped. `defineParams` throws on a bad default or preset, so a mistake shows
  at the first render, not in a visitor's URL.
- **The URL holds only what differs** from the defaults, or from `?preset=` when one is
  named.
- **The store tells a listener only about its own key**, so a slider drives a uniform
  without rendering React.
- **`stage.tone`** sets the page's theme while the experiment is shown (`ThemeProvider`
  forces it; the home is dark), so the info panel never sits dark beside a pale scene:
  fixed, `'theme'` to leave the visitor's choice, or read from the values when a param
  changes the background. The palette offers a theme only when none is forced.
  `'theme'` is resolved in CSS (`[data-tone]` in `globals.css`), never in React: the theme
  is only known in the browser, and a server-rendered attribute is not corrected on
  hydration.

### Adding an experiment

1. `experiments/<slug>/` with a `package.json` named `@lab/<slug>`, exporting `./meta`,
   `./params` and `./experiment`, depending on `@lab/kit` and whatever it renders with.
2. `bun add '@lab/<slug>@workspace:*'` at the root, or Bun does not link it.
3. `scripts/registry.ts` finds it before dev, build, type-check and test, checks the
   three steps above, and writes `lib/experiments/registry.generated.ts` (gitignored):
   metadata eagerly, the experiment and its params as lazy chunks.

`draft: true` keeps it out of production; previews and local runs show it.

### The site

- **Two route groups.** `app/(stage)/layout.tsx` mounts `Shell` once for `/` and every
  `/<slug>`, so moving between experiments swaps only the stage and the
  info panel's content: the Index, the toolbar and an open panel stay. `Scenes` keeps the
  old stage over the new one and pulls it out of focus once the new scene has drawn
  (`useCurrent().drawn`), and the page takes the new tone at that moment
  (`useShownEntry`), so no ground shows between two scenes. The panel's content leaves and
  cascades in while it scrolls back to the top. `app/(preview)`
  holds `/<slug>/preview`, the experiment alone. All static (`dynamicParams = false`).
- **`app/_components/`**: `Shell`, `Stage` (canvas, capability check, fallback to the
  recording), `IndexRail` (the Index, opened by approaching the edge; `IndexToggle` fades it out
  altogether, kept in local storage; its thumbnail, the cascade; `Glass` blurs behind the
  badges from outside the list, whose fade mask stops any backdrop-filter within it), `Info`, `Toolbar`,
  `Palette` (⌘K or Ctrl+K, cmdk on the blog's design), `Heading`, `Home` (the home scene).
- **`components/prose/`** and **`components/ui/`** hold what is ported from the blog
  (`SectionHeading` without its dotted rule, `Table`, the table primitive) and the
  portfolio (`tooltip`): change one in every repo until a shared package replaces them.
- **`components/icons/`** holds the animated icons from the `@hugeicons-animated`
  registry (`components.json`), driven through their ref handle, never on mount.
- **`lib/stage/run.ts`** owns the loop: device pixels capped at 2, a delta capped so a
  resumed tab does not jump, time held under reduced motion with a redraw only when a
  value changes, a resize applied once the size has held still, and a mount that never
  outlives its page. The canvas is as wide as the window and centred in its column, so
  the info panel's slide moves the scene without resizing it.
- **A mount receives `pointer`**, where the pointer last was, so a scene that follows it
  starts in place instead of waiting for the next move.
- **Media** for an experiment lives on the CDN at `lab/<slug>/poster.jpg` and
  `preview.mp4` (`lib/cdn.ts`): the Index's thumbnail and the fallback when a browser
  cannot run it.
- **Tokens** are the blog's, cut to what the Lab uses: `--base-hue`, three text tiers,
  `--primary`, the glass rim. Surfaces (palette, info, thumbnail) follow the page's
  theme; what sits bare on the scene uses `--ink*` from `[data-tone]`.

## Testing

Vitest, colocated as `name.test.ts`. Logic worth testing lives in pure modules. Prove a
test by breaking the code it guards.
