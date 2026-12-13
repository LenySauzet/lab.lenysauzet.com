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
- **The panel stays open across reloads** (`useInfoOpen`, local storage). Its width comes from
  `data-info` on `<html>`, set by `INFO_SCRIPT` before the first paint and by the setter after,
  so a static page opens with the panel already out, never sliding.
- **The panel's content** leaves where it stands and cascades in at the top; `data-retint`
  eases its colours with the scene's tone, in the base layer so a component's own
  transition still wins.
- **The panel** (`Panel/`) renders the scene's schema from `useStage().store`, one row per
  control in the style of Source. A slider is its row: a press jumps it to the pointer
  and a drag follows, the arrow keys step it, a double click resets it. Its feel is the blog's
  (the fill follows on a spring, grip clear of the text, detents, a stretch past either end),
  and its geometry is `lib/panel/track.ts`. A control's `description` shows on its label and in
  About's Controls table, beside its type and default (`typeOf`, `defaultOf`). Every
  change goes through the store, so the address bar and presets follow. A select is
  `Choice`, Radix's in the panel's glass, which hands focus back to its row only after the
  keyboard so a click leaves no ring. Its row presses inside an unscaled trigger, the anchor the
  popover measures; the popover fades and zooms in and out like the blog's (`tw-animate-css`), and
  an option lights on hover or keyboard focus, not on the focus it gets on opening. An experiment's presets sit in one such
  select headed by Default, reading Custom once a value moves; a visitor's
  looks (`lib/panel/presets.ts`) reorder, rename, overwrite and delete. Once the pointer leaves, the panel rests after half
  a second (`use-panel-rest.ts`, `glass-rest`): its content and rim fade to 40% and its glass
  thins, never its own opacity, which Chromium leaves without its blur when interrupted. A pass
  too quick for the panel to wake rests it again at once, never held halfway. It appears
  resting, whole only under the pointer, unless a field, an open select or keyboard
  focus holds it, and never on touch. The header's search
  filters the rows through `searchSchema` (`lib/panel/search.ts`): labels, keys and
  descriptions, accents ignored, a group kept whole when its name matches. The glass button,
  field and `inline-code` utilities in `globals.css` copy the blog's outline button and inline
  code. The toolbar's Controls button and the panel's close share `usePanelOpen`. Every section
  starts folded. The panel
  drags by its header (`use-panel-drag.ts`): it follows the pointer exactly, resists past its
  bounds (`lib/panel/drag.ts`) and springs back inside on release. Its top bound is its resting
  row, so it never settles over the toolbar and the heading. Dragged down, it shrinks to keep its inset
  from the bottom, down to a shortest height, and scrolls. Its height never
  exceeds the room below it (`--panel-y`), so opening sections scrolls it, never pushes it
  off screen. Its scrolling body fades at an edge only while there is more to
  scroll that way, through `useEdgeFade`, shared with About and the palette.
- **The toolbar has one hint**, not a tooltip per button (`Toolbar/Hint.tsx`), sized by its
  label in CSS. Its position, width and the arriving label's offset run on one spring, so
  the label lands with the bubble. No `layout`: its projection re-places leaving labels on
  every resize. A leaving label keeps the direction it left in (`usePresenceData`). Once
  closed it reopens in place. Focus opens it only when visible, or returning to the tab
  reopens the last button clicked.
