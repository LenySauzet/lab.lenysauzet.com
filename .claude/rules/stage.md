---
paths:
  - "app/_components/Stage/**"
  - "app/_components/Shell/**"
  - "app/(preview)/**"
  - "lib/stage/**"
  - "hooks/use-stage.ts"
  - "hooks/use-shown-entry.ts"
  - "hooks/use-tone.ts"
---

# The stage

- **`Shell` mounts once** for `/` and every `/<slug>`: moving between experiments swaps
  the stage and the panel's content, while the Index, the toolbar and an open panel stay.
- **Only the wanted scene publishes.** `Scenes` and the preview set `useStage().wanted`;
  a `Stage` writes `drawn`, `store` and `engine` only while its id is the wanted one, or a
  scene left mid-load would land over the one that replaced it.
- **The swap waits for `drawn`.** `Scenes` keeps the old layer on top and blurs it out
  once the new scene has drawn, and the theme follows `drawn` (`useShownEntry`), so no
  ground shows between two scenes.
- **`useTone` subscribes to the tone, not the values**: a slider must not render the
  shell.
- **The canvas is as wide as the window**, centred in its column, so the info panel's
  slide moves the scene without resizing it.
- **A mount receives `pointer`**, where the pointer last was (`lib/stage/pointer.ts`,
  tracked by `Shell`), so a scene that follows it starts in place.
- **`'theme'` is resolved in CSS** (`[data-tone]` in `globals.css`), never in React: the
  theme is only known in the browser, and a server-rendered attribute is not corrected on
  hydration.
