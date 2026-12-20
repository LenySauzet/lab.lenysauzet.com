---
paths:
  - "experiments/**"
  - "packages/**"
  - "scripts/**"
  - "lib/experiments/**"
---

# Experiments

**`@lab/kit` depends on nothing**, three.js least of all: an experiment creates its own
renderer, so each one pins its own version (and its `@types/three`) and a kit change never
upgrades them. An experiment imports `@lab/kit` and shared `packages/*`, never another
experiment: ESLint enforces it.

## The contract

| File | What it declares |
|---|---|
| `meta.ts` | `defineExperiment`: title, summary, description, `date` and optional `updated` (it throws on a malformed date or an `updated` before `date`), collection, stack, `needs`, `controls`, `stage.tone`, links, credits, `draft` |
| `params.ts` | `export const params = defineParams(...)`: `slider`, `color`, `select`, `toggle`, `vector2`, `button`, `group`, presets |
| `experiment.ts(x)` | `export default defineMount(...)`: renders into a canvas, returns `frame`, `resize`, `dispose` and the `engine` it runs on. An interface draws with the DOM instead: `defineView` hands it a `root` element, and `defineComponent` from `@lab/react` renders a React component there, given `values` |
| `demo.ts` (optional) | `export default defineDemo([...])`: the steps a visitor's hand would take (`move`, `click`, `drag`, `type`, `wait`), played by the toolbar's Demo button and filmed by `bun run record` |

- **`defineParams` throws** on a bad default or preset and on a key declared twice: values
  are one flat object the URL writes by name, so a mistake shows at the first render.
- **A value is always normalised**: sliders clamp and snap, an unreadable value is dropped.
  A colour is a `#rrggbb` hex, or `#rrggbbaa` when it declares `alpha: true`.
  The URL holds only what differs from the defaults, or from `?preset=`.
- **The store tells a listener only about its own key**, so a slider drives a uniform
  without rendering React.
- **Time comes from `frame({ time })`**, never a clock of the renderer's own (TSL's `time`
  node runs on `performance.now()`): only the contract's time holds under reduced motion
  and skips the gap of a hidden tab.
- **An interface is its own React root**, sharing the page's React but not its context:
  it styles itself with Tailwind and the page's tokens, so `'theme'` suits it. Its pipette
  is the browser's, having no pixels of its own to read, and it declares `react` as a peer,
  never a version.
- **An interface is two files**: the component itself, which takes props and knows nothing
  of the Lab, and `experiment.tsx`, which hands it the values. `defineComponent` also gives
  the `surface` element: pass it as the `container` of anything that portals (a menu, a
  popover), or it lands on `body`, outside the stage and its recordings.
  Keep it non-modal (`modal={false}`): a modal one turns off the pointer on the whole page,
  the Lab's buttons included.
- **shadcn in an experiment** is set up there: a `components.json` whose aliases are the
  package's own `#components` imports (`package.json#imports`), with `utils` pointing at the
  `cn` package. `bunx shadcn@latest add <item>` run in the folder then writes into it. The
  theme carries shadcn's standard tokens (`popover`, `accent`, `muted`, `destructive`,
  `input`) and its `caret-blink` animation, so its components need nothing more.
- **A demo finds its targets as a screen reader does**, by role and accessible name
  (`{ role: 'button', name: 'Subscribe' }`), or at a spot given as a fraction of the stage:
  a control a demo cannot find is a control a screen reader cannot name. A drag can end at
  an offset from where it took hold (`{ dx, dy }`), for what moves, and never closer than
  24 px to the stage's edge. It plays in laps: each starts with a rest at home and ends
  walking back there, so a demo that also puts its component back films as a seamless loop.
  `color` gives its cursor the experiment's own colour; the Lab's accent otherwise.
- **A scene reads the pointer from `context.pointer.at`**, never from `window`: the stage
  feeds it the visitor's pointer, or the demo cursor while a demo plays.
- **`stage.tone`** themes the page while the experiment is shown: fixed, `'theme'` for the
  visitor's choice, or read from the values. A specimen on a pale ground takes
  `paleStage` from `@lab/specimen/stage` in both `meta.ts` and `experiment.ts`, so the two
  cannot disagree.

## Adding one

1. `experiments/<slug>/`, the slug kebab-case and starting with a letter, with a
   `package.json` named `@lab/<slug>` exporting `./meta`, `./params` and `./experiment`.
2. `bun add '@lab/<slug>@workspace:*'` at the root, or Bun does not link it.
3. `scripts/registry.ts` checks the slug, the name, the link and the three exports, then
   writes, gitignored, `lib/experiments/registry.generated.ts`, the metadata and the
   params alone, which the server reads (into `/<slug>/index.md` among others), and
   `loaders.generated.ts`, each experiment with its params as one lazy pair of chunks,
   which only the browser imports: an experiment's code never enters the server's graph.

**Renaming** one keeps its old address: `formerly: ['orb']` in `meta.ts` redirects
`/orb` and every page under it, permanently. Keep it for good; the registry refuses a
former name that is an experiment again, or claimed twice.

`draft: true` keeps it out of production; previews and local runs show it, never indexed:
out of the sitemap, `llms.txt` and the lab's structured data (`indexed`).

## Recordings

`bun run record` films each experiment and the home from the real build, so its media
cannot drift from it: a poster and a video at 1920×1080, the fallback when a browser
cannot run it and the share card's backdrop, and a thumbnail and preview at 640 for the
Index. They go to the CDN under `lab/<name>/`, named by their content and cached for a
year, and `lib/recordings.json` records them with a fingerprint of the experiment's files
in git, the `@lab` packages it draws with (`@lab/kit` aside) and the recording settings.
Commit it with the change.

- `bun run record` films what changed; `record orb` or `--all` force it. `--check` runs
  every scene and records nothing: run it after touching the kit or the stage, which no
  fingerprint covers (an experiment's own three.js is in its own).
  CI runs `--stale`, which only warns.
- Nothing is deleted while recording. CI's sweep, on each push of the manifest to `main`
  and weekly, lists `lab/` and deletes a file older than a week that nothing names: not
  the manifest of a production release from the last thirty days (the last five at
  least, so a rollback keeps its media), nor of any branch. It stops rather than guess
  when a manifest or GitHub cannot be read. Nothing else may write to `lab/`.
- `record` drops the entry of an experiment that no longer exists; `--stale` warns of it.
- Playwright's clock drives time, one frame per step, so a slow machine films the same
  clip. A scene without a demo films eight seconds while the pointer traces a slow loop,
  and its last half second fades into its first. A demo films exactly one lap; a DOM scene
  whose last frame differs from its first dips through the stage background instead, so two
  layouts never overlap. A scene that fails (an error, the fallback, a blank frame, three minutes) keeps
  its media, uploads nothing and lets the rest finish.
- An experiment that is not recorded yet has no media: its thumbnail is its title.
