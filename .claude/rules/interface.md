---
paths:
  - "app/_components/IndexRail/**"
  - "app/_components/Info/**"
  - "app/_components/Palette/**"
  - "app/_components/Toolbar/**"
  - "components/**"
  - "hooks/**"
  - "app/globals.css"
---

# The interface

- **Tokens are the blog's**, cut to what the Lab uses: `--base-hue`, three text tiers,
  `--primary`, the glass rim. Surfaces (palette, panel, thumbnail, the toolbar's hint) follow the
  page's theme; what sits bare on the scene uses `--ink*` from `[data-tone]`.
- **Ported, not shared yet.** `components/prose/` (`SectionHeading` without its dotted
  rule, `Table`) and `components/ui/` (`badge`, `command`, `table` from the blog): change one in every repo until a shared package replaces them.
- **Animated icons** in `components/icons/` come from the `@hugeicons-animated` registry
  (`components.json`), reshaped on arrival: plain components taking `ref`, driven through
  `useIconAnimation`'s handle, never on mount or hover of their own.
- **Reduced motion is read live** with `usePrefersReducedMotion`, never Motion's
  `useReducedMotion`, which reads once at mount. `EASE` and `AT_ONCE` live in
  `lib/motion.ts`.
- **The page keeps `overscroll-behavior-y` at `auto`**: Chromium drops the bounce of every
  nested scroller (the Index, the panel, a demo's own) when the root sets it to `none`. Only
  the x axis is `none`, so a horizontal drag on a scene never swipes back in history.
- **A list's fade mask stops any `backdrop-filter` inside it**: a blur under one of its
  rows cannot see the scene.
- **The Index** opens by the pointer's distance to its own left edge, measured each move (the
  panel pushes it right), not by hovering an element, so crossing the heading to reach
  `IndexToggle` keeps it open; the toggle hides it altogether, kept in local storage. Its thumbnail keeps the last frame until the next poster is ready
  (`thumbnail-layers.ts`).
- **The panel stays open across reloads** (`useInfoOpen`, local storage). Its width comes from
  `data-info` on `<html>`, set by `INFO_SCRIPT` before the first paint and by the setter after,
  so a static page opens with the panel already out, never sliding.
- **The panel's content** leaves where it stands and cascades in at the top; `data-retint`
  eases its colours with the scene's tone, in the base layer so a component's own
  transition still wins.
- **The toolbar has one hint**, not a tooltip per button (`Toolbar/Hint.tsx`): it glides to
  the button pointed at, sized by its label in CSS; only the change of width is animated,
  then released. No `layout`: its projection re-placed every label on each resize and made
  fast sweeps erratic. Position, width and the arriving label's offset are one spring, so
  the label lands as the bubble does. Labels are centred on an invisible copy, so the old
  and new one never shift each other. Each appearance is a new element that keeps the
  direction it left in. Once closed it reopens in place as a new bubble. Focus opens it
  only when visible, or returning to the tab reopens the last one clicked.
