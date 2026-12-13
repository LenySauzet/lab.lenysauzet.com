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
| `experiment.ts` | `export default defineMount(...)`: renders into a canvas, returns `frame`, `resize`, `dispose` and the `engine` it runs on |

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
- **`stage.tone`** themes the page while the experiment is shown: fixed, `'theme'` for the
  visitor's choice, or read from the values. A specimen on a pale ground takes
  `paleStage` from `@lab/specimen/stage` in both `meta.ts` and `experiment.ts`, so the two
  cannot disagree.

## Adding one

1. `experiments/<slug>/`, the slug kebab-case and starting with a letter, with a
   `package.json` named `@lab/<slug>` exporting `./meta`, `./params` and `./experiment`.
2. `bun add '@lab/<slug>@workspace:*'` at the root, or Bun does not link it.
3. `scripts/registry.ts` checks the slug, the name, the link and the three exports, then
   writes `lib/experiments/registry.generated.ts` (gitignored): metadata eagerly, the
   experiment and its params as one lazy pair of chunks, and the params alone for the
   server, which writes them into the experiment's Markdown at `/<slug>/index.md`.

`draft: true` keeps it out of production; previews and local runs show it, never indexed:
out of the sitemap, `llms.txt` and the lab's structured data (`indexed`).

## Recordings

`bun run record` films each experiment and the home from the real build, so its media
cannot drift from it: a poster and a video at 1920×1080, the fallback when a browser
cannot run it and the share card's backdrop, and a thumbnail and preview at 640 for the
Index. They go to the CDN under `lab/<name>/`, named by their content and cached for a
year, and `lib/recordings.json` records them with a fingerprint of the experiment's folder
and the `@lab` packages it draws with, `@lab/kit` aside. Commit it with the change.

- `bun run record` films what changed since; `record orb` or `--all` force it.
- `--prune`, after the merge, deletes the files no manifest names any more, on `main` or
  here: a recording replaced on a branch stays on the CDN until then, since production
  still shows it.
- `--check` runs every scene, records nothing: run it after touching the kit, the stage
  or three.js. CI runs `--stale`, which only warns.
- Playwright's clock drives time, one frame per step, so a slow machine films the same
  clip; the pointer traces a slow loop and the clip's last half second fades into its
  first. One scene failing (an error, the fallback, a blank frame) keeps its old media
  and lets the rest finish.
- An experiment that is not recorded yet has no media: its thumbnail is its title.
