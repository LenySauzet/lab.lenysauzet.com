---
paths:
  - "app/_components/IndexRail/**"
  - "app/_components/Info/**"
  - "app/_components/Palette/**"
  - "app/_components/Panel/**"
  - "app/_components/Toolbar/**"
  - "app/_components/Demo/**"
  - "lib/demo/**"
  - "components/**"
  - "hooks/**"
  - "lib/panel/**"
  - "app/globals.css"
---

# The interface

- **Tokens are the blog's**, cut to what the Lab uses: `--base-hue`, three text tiers,
  `--primary`, the glass rim. Surfaces (palette, panel, thumbnail, the toolbar's hint) follow the
  page's theme; what sits bare on the scene uses `--ink*` from `[data-tone]`.
- **Ported, not shared yet.** `components/prose/` (`SectionHeading` without its dotted
  rule, `Table`) and `components/ui/` (`badge`, `command`, `table` from the blog): change
  one in every repo until a shared package replaces them.
- **Animated icons** in `components/icons/` come from the `@hugeicons-animated` registry
  (`components.json`), reshaped on arrival: plain components taking `ref`, driven through
  `useIconAnimation`'s handle, never on mount or hover of their own.
- **Reduced motion is read live** with `usePrefersReducedMotion`, never Motion's
  `useReducedMotion`, which reads once at mount. `EASE`, `AT_ONCE` and `MORPH` live in
  `lib/motion.ts`.
- **The page keeps `overscroll-behavior-y` at `auto`**: Chromium drops the bounce of every
  nested scroller (the Index, the panel, a demo's own) when the root sets it to `none`. Only
  the x axis is `none`, so a horizontal drag on a scene never swipes back in history.
- **A list's fade mask stops any `backdrop-filter` inside it**: a blur under one of its
  rows cannot see the scene.
- **The Index** opens by the pointer's distance to its own left edge, measured each move (the
  panel pushes it right), not by hovering an element, so crossing the heading to reach
  `IndexToggle` keeps it open; the toggle hides it altogether, kept in local storage. Its
  thumbnail keeps the last frame until the next poster is ready (`thumbnail-layers.ts`).
- **About stays open across reloads** (`useInfoOpen`, local storage). Its width comes from
  `data-info` on `<html>`, set by `INFO_SCRIPT` before the first paint and by the setter after,
  so a static page opens with About already out, never sliding.
- **About's content** leaves where it stands and cascades in at the top; `data-retint`
  eases its colours with the scene's tone, in the base layer so a component's own
  transition still wins.
- **The controls panel** (`Panel/`) renders the scene's schema from `useStage().store`; every
  change goes through the store, so the address bar and presets follow. Pure logic sits in
  `lib/panel/` (slider geometry, drag bounds, presets, search, colour).
  - It rests through `glass-rest` (`use-panel-rest.ts`): content and rim fade, never the
    panel's own opacity, which Chromium leaves without its blur when interrupted. The delay
    lives in TypeScript, since a CSS `transition-delay` freezes an interrupted wake halfway.
  - `Choice` and `ColorPicker` press inside an unscaled trigger: the popover measures the
    trigger as it opens. Their popovers carry `data-panel-popup`, which keeps the panel awake.
  - `ColorPicker` holds hue and saturation in HSV, so a grey or black hex keeps them. Its
    eyedropper reads a canvas through the stage's `Loupe`. A DOM surface has no pixels to
    read, so there it is the browser's `EyeDropper`, where one exists (Chromium), and hidden
    elsewhere. Never open that one from an automated browser: its macOS sampler holds every
    click on the screen until a person closes it. While either picks, the popover ignores
    outside presses, and the loupe stops its own clicks before Radix reads them.
  - Its height is capped by the room below it (`--panel-y`), so opening sections scrolls it.
- **The toolbar has one hint**, not a tooltip per button (`components/Hint`), sized by its
  label in CSS. Its position, width and the arriving label's offset run on one spring, so
  the label lands with the bubble. No `layout`: its projection re-places leaving labels on
  every resize. A leaving label keeps the direction it left in (`usePresenceData`). Once
  closed it reopens in place. Focus opens it only when visible, or returning to the tab
  reopens the last button clicked.
- **The Demo button** shows only for an experiment with a `demo.ts`, and `?demo` starts it
  on arrival. Its events are synthetic, so a click, a wheel or a key inside the stage,
  being trusted, stops it, while moving the mouse does not: the hand has to reach Stop.
  It focuses only a field it types into, since a script's focus shows the ring.
- **During a demo the stage hears only the demo, the shell only the visitor.** The demo
  acts on what lies in the stage under its cursor, never on the shell above it; the
  stage drops the visitor's hover and moves; and the shell's window listeners (the Index,
  `trackPointer`) listen in capture and skip untrusted events.
- **The demo's cursor** draws each frame imperatively and holds React state only for its
  shape and press. Its shape follows the page's own `cursor`, then the role under it, and
  its trail of three ghosts and its tilt follow its speed, both off under reduced motion.
