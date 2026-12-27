# scripts

What CI runs (`.github/workflows/golden.yml`), runnable locally with the same flags. The harness is niced (`nice -n 15`).

| script | what | when |
| --- | --- | --- |
| `sandbox.sh <dir> <command>...` | a command against a private podman store, `PAPERBOAT_RUNTIME_DIR`, `PAPERBOAT_HOME`, `XDG_DATA_HOME`, `XDG_STATE_HOME`, `XDG_CONFIG_HOME`, `TMPDIR` and `HOME` (new hubs' `~/Documents/paperboat`, `XDG_DOCUMENTS_DIR`) under `<dir>`, and its own `XDG_RUNTIME_DIR` in `/run/user/<uid>/pb-sandbox` (Paperboat's `scripts/sandbox.sh` at the commit this file pins: fetched once into `~/.cache/paperboatlab`, and run only when it is that file) | around `golden.sh` (which makes this checkout's own without one: `sandbox.sh -- <command>`, in `~/.cache/pbs/<id>`) and `golden.py`, which refuses to run outside one |
| `golden.sh <folder>/...` | `golden.py --strict` over some groups | `scripts/golden.sh julix/` |
| `sandbox-test.sh` | `sandbox.sh` finds Paperboat's sandbox: it refuses outside one, `--` makes one, and with no copy of the pinned file, or another one, nothing runs. Paperboat's CI tests the sandbox itself | CI (`golden.yml`); after a change to `sandbox.sh` |
| `macos-tools-test.sh` | the scripts with macOS's tools (a realpath with no `-m`, no getent) on any system: `sandbox-test.sh`, `fetch-paperboat.sh` and `omc-docker.sh` (their downloads faked) | CI (`golden.yml`); after a change to these scripts |
| `fetch-paperboat.sh <dir> [<tag>]` | paperboat and paperboatd from a release's rpm, unpacked | before `golden.sh simplicial/` or `hubs/` without an installed paperboat |
| `omc-docker.sh <bin> <home>` (in a sandbox) | an `omc` that runs OpenModelica's image | before `golden.sh modelica/` or `hubs/` without omc |
| `changed.sh <name>=<paths>...` | whether a group of paths changed since the base (`BASE`), as `<name>=true\|false` | CI's `Changed paths`: which groups a pull request runs |
| `changed-test.sh` | `changed.sh`'s own test, in a throwaway repository, with a paste as macOS's | CI (`golden.yml`); after a change to `changed.sh` |

The checks of `simplicial/` and `hubs/` run the examples as a person gets them, so their sandbox needs the released apps
first: `scripts/sandbox.sh <dir> paperboat app install simplicial`, then the same with `paperboat package install
control` (the `ctl-*` flows), then `scripts/sandbox.sh <dir> scripts/golden.sh simplicial/`.

A pull request runs a group only when its folder, `golden.py`, `scripts/`, `tools/` or golden.yml changed; dev and
main run every group, and so does the nightly run.
