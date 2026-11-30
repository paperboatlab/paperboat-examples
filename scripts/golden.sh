#!/usr/bin/env bash
# usage: scripts/golden.sh <folder>/... : golden.py --strict over some groups (simplicial/, julix/, ...), in a sandbox
# (the one you are in, else this checkout's own: scripts/sandbox.sh --)
# A sandbox because the stations lease their runtimes from paperboatd (podman or docker): never your own daemon or store.
set -euo pipefail
cd "$(dirname "$0")/.."
[ $# -gt 0 ] || { sed -n 2p "$0" >&2; exit 2; }
[ -n "${PAPERBOAT_SANDBOX:-}" ] || exec scripts/sandbox.sh -- scripts/golden.sh "$@"
scripts/sandbox.sh --check
export CMAKE_BUILD_PARALLEL_LEVEL=${CMAKE_BUILD_PARALLEL_LEVEL:-2}  # a C++ station's build; CI sets 4
if command -v paperboat >/dev/null; then paperboat runtime list; fi
nice -n 15 python3 golden.py --strict "$@"
