# lab.lenysauzet.com

The Lab of [Lény Sauzet](https://lenysauzet.com): experiments in graphics, simulation and
interfaces, each one live at its own address. The [blog](https://blog.lenysauzet.com)
tells how they were made.

## Getting started

Requires [Bun](https://bun.sh) 1.4+ and Node 24+.

```bash
bun install
bun dev
```

## Layout

```
app/              the site: the shell, the stage, the Index, the info panel, the palette
components/       ui primitives, prose and animated icons
hooks/            stores and React hooks
lib/              the catalogue, the render loop, motion and keys
packages/kit/     what every experiment is written against: meta, params, the store, mount
packages/specimen/ the placeholder scene the first experiments and the home page share
experiments/      one workspace package per experiment, with its own dependencies
scripts/          the registry, generated from experiments/ before every run
```

## License

[MIT](LICENSE) for the code. The experiments' visual work stays © Lény Sauzet.
