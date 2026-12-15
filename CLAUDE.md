# CLAUDE.md

Guidance for Claude Code and every other agent working in this repo. `AGENTS.md` points
here. This file holds what every task needs; the rules in `.claude/rules/` hold the traps
of one part of the code. **Before touching a path, read the rule that covers it.**

## Commands

```bash
bun dev              # Development server (writes the registry first)
portless             # The same, at https://lab.lenysauzet.localhost
bun run build        # Production build
bun start            # Serve the production build
bun lint             # ESLint (eslint-config-next)
bun run type-check   # Route types (next typegen), then tsc --noEmit
bun run test         # Vitest, single run
bun run test:watch
bun run registry     # Regenerate the registry, loaders and redirects in lib/experiments
bun run record       # Film what changed onto the CDN (--check, --all, <name>)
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
quotes; never run `prettier` on a directory, only with `--single-quote --print-width 130`
on exact paths.

## Architecture

A **Bun workspaces monorepo** around one **Next.js 16 App Router** app at the root. This
Next.js has breaking changes from what you know: read `node_modules/next/dist/docs/`
before using an API.

| Path | What it holds |
|---|---|
| `app/(stage)/` | `/` and every `/<slug>`, under one `Shell` mounted once, with each one's Markdown and share card |
| `app/(preview)/` | `/<slug>/preview`, the experiment alone |
| `app/_components/` | The shell's parts: `Shell`, `Stage`, `IndexRail`, `Info`, `Toolbar`, `Palette`, `Home` (the home scene), `ThemeProvider`, `document.ts` (fonts and body classes) |
| `components/` | What more than one place uses: `ui/` (shadcn primitives), `prose/`, `icons/`, `Hint/` (the one moving tooltip of a row of buttons) |
| `hooks/` | Zustand stores and React hooks: `use-stage` (what the stage shows), `use-tone`, `use-palette`, `use-index-shown`, … |
| `lib/` | Logic by domain: `experiments/` (catalogue, order, metadata, presentation), `seo/` (structured data crediting the portfolio's person, the Markdown of each experiment and `llms.txt`), `stage/` (the loop, the address bar, capabilities, the pointer, the loupe), `panel/` (row values, saved looks, colour, the browser's eyedropper), `demo/` (playing a demo: targets, the cursor's path and shape), `motion.ts`, `keys.ts`, `info.ts`, `site.ts`, `cdn.ts` |
| `packages/kit` | `@lab/kit`, the contract every experiment is written against |
| `packages/react` | `@lab/react`, `defineComponent`: a React component as an interface experiment |
| `packages/specimen` | `@lab/specimen`, the placeholder scene the stand-in experiments and the home share |
| `experiments/<slug>/` | One workspace package per experiment |
| `scripts/` | The registry, generated from `experiments/` before every run, with the former names' redirects; `record`, the media; `sweep`, which CI runs to delete media nothing shows |

## Testing

Vitest, colocated as `name.test.ts` anywhere under the folders above. Logic worth testing
lives in pure modules; a component is not tested in jsdom. Prove a test by breaking the
code it guards.

## Rules by path

| Working in | Read |
|---|---|
| `experiments/`, `packages/`, `scripts/`, `lib/experiments/` | `.claude/rules/experiments.md` |
| `app/_components/Stage`, `Shell`, `lib/stage/`, `hooks/use-stage.ts`, `hooks/use-tone.ts` | `.claude/rules/stage.md` |
| `app/_components/IndexRail`, `Info`, `Palette`, `Panel`, `Toolbar`, `components/`, `lib/panel/`, `app/globals.css` | `.claude/rules/interface.md` |
