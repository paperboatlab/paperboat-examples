#!/usr/bin/env bash
# usage: scripts/sandbox.sh <dir> scripts/golden.sh <folder>/... : golden.py --strict over some groups (simplicial/, julix/, ...), in a sandbox
# A sandbox because the stations lease their runtimes from paperboatd (podman or docker): never your own daemon or store.
set -euo pipefail
cd "$(dirname "$0")/.."
[ $# -gt 0 ] || { sed -n 2p "$0" >&2; exit 2; }
scripts/sandbox.sh --check
if command -v paperboat >/dev/null; then paperboat runtime list; fi
nice -n 15 python3 golden.py --strict "$@"
