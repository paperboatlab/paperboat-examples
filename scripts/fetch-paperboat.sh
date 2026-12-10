#!/usr/bin/env bash
# usage: scripts/fetch-paperboat.sh <dir> [<tag>] : paperboat and paperboatd from a release's rpm (the newest by default), unpacked into <dir>
# Prints the bin folder and, in CI, puts it on the PATH. Needs gh (GH_TOKEN), rpm2cpio and cpio.
set -euo pipefail
[ $# -ge 1 ] || { sed -n 2p "$0" >&2; exit 2; }
dir=$(mkdir -p "$1" && cd "$1" && pwd -P)  # macOS's realpath has no -m
tag=${2:-$(gh release list -R paperboatlab/paperboat -L 1 --json tagName -q '.[0].tagName')}
[ -n "$tag" ] || { echo "fetch-paperboat.sh: no paperboat release" >&2; exit 1; }
mkdir -p "$dir"
gh release download "$tag" -R paperboatlab/paperboat -p 'paperboat-cli-*.x86_64.rpm' -D "$dir" --clobber
(cd "$dir" && rpm2cpio paperboat-cli-*.rpm | cpio -idm --quiet)
echo "$dir/usr/bin"
[ -z "${GITHUB_PATH:-}" ] || echo "$dir/usr/bin" >> "$GITHUB_PATH"
