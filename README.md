# Paperboat examples

Examples for the [Paperboat](https://github.com/paperboatlab/paperboat) apps, grouped by app, each
with golden results that CI checks: Simplicial stations, Julix folders, Modelica models, Malachite
hubs of notes, and hubs that use them all. They exist to prove the apps and to learn them from, not as products.

**Docs:** each group's README below, and each app's manual at <https://paperboatlab.org/apps/>.

## Layout

```text
simplicial/   the ten-level Simplicial tutorial curriculum: stations and flows
julix/        standalone Julix folders: scripts and notebooks
modelica/     standalone Modelica models, for Articula and omc
malachite/    standalone Malachite hubs: Markdown notes
hubs/         hubs that use every app
legacy/       the nine stations from before the curriculum, kept for reference; not tested
golden.py     the golden harness; its manifest, example.toml, is in docs/golden.md
tools/        helpers the checks run
journeys/     user journeys against the release builds, run before each release is published
```

Each example's `example.toml` names the app it opens in, its display name and a one-line
description. Simplicial finds its stations in `simplicial/` of a checkout next to its own (or
`$PAPERBOAT_EXAMPLES_DIR`); `paperboat station examples` fetches this repository when there is none.

## Check

```sh
python3 golden.py            # every example: run headless, compare with its golden files
python3 golden.py --update simplicial/09-modular-synth-cpp   # rewrite one example's golden files
```

What CI runs, the same way: [scripts/README.md](scripts/README.md) (`scripts/sandbox.sh ../pb-sandbox scripts/golden.sh julix/`).

A C++ station builds against a [simplicial](https://github.com/paperboatlab/simplicial) checkout
next to this one (or `$SIMPLICIAL_DIR`); a check whose tools are missing is skipped, not failed.

## CI

| Check | What it runs | `dev` |
| --- | --- | --- |
| Golden | `golden.py` over each group, on Linux | [![golden](https://github.com/paperboatlab/paperboat-examples/actions/workflows/golden.yml/badge.svg?branch=dev)](https://github.com/paperboatlab/paperboat-examples/actions/workflows/golden.yml?query=branch%3Adev) |
| Journeys | [`journeys/`](journeys/README.md) on the newest betas, nightly; each release runs it first | [![journeys](https://github.com/paperboatlab/paperboat-examples/actions/workflows/journeys.yml/badge.svg?branch=dev)](https://github.com/paperboatlab/paperboat-examples/actions/workflows/journeys.yml?query=branch%3Adev) |

## Licence

GNU General Public License version 3 (see [LICENSE](LICENSE)).
