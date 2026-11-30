#!/usr/bin/env bash
# usage: scripts/install-toolkits.sh <simplicial checkout> <toolkit checkout>... : copy each toolkit's engine/toolkit/<name> into the checkout's engine/toolkit/, as `paperboat toolkit install` puts it
set -euo pipefail
[ $# -ge 2 ] || { sed -n 2p "$0" >&2; exit 2; }
dest=$1/engine/toolkit; shift
[ -d "$dest" ] || { echo "install-toolkits.sh: $dest is not a simplicial checkout's engine/toolkit" >&2; exit 1; }
for t in "$@"; do
  kits=("$t"/engine/toolkit/*/)
  [ -d "${kits[0]}" ] || { echo "install-toolkits.sh: no engine/toolkit/<name> in $t" >&2; exit 1; }
  cp -r "${kits[@]}" "$dest"/ && echo "installed ${kits[*]}"
done
