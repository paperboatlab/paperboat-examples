#!/usr/bin/env bash
# usage: scripts/macos-tools-test.sh : the scripts with macOS's tools, on any system (#88): a realpath with no -m, no
# getent and a dscl first on the PATH. sandbox-test.sh passes; fetch-paperboat.sh and omc-docker.sh (gh, rpm2cpio,
# cpio and docker faked) take a path that doesn't exist yet and put their files there, resolved.
set -euo pipefail
cd "$(dirname "$0")/.."
t=$(cd "$(mktemp -d)" && pwd -P)
trap 'chmod -R u+w "$t" 2>/dev/null; rm -rf "$t"' EXIT
fail() { echo "macos-tools-test.sh: $*" >&2; exit 1; }
mkdir "$t/bin"
tool() { printf '#!/bin/sh\n%s\n' "$2" > "$t/bin/$1"; chmod +x "$t/bin/$1"; }
real=$(command -v realpath)
tool realpath "for a; do case \$a in -m*) echo 'realpath: illegal option -- m' >&2; exit 64 ;; esac; done; exec $real \"\$@\""
# your home as macOS's directory service gives it (sandbox.sh reads it in place of getent): the real dscl on a Mac
if ! command -v dscl >/dev/null; then
  home=$(getent passwd "$(id -u)" | cut -d: -f6)
  tool dscl "[ \"\$*\" = '. -read /Users/$(id -un) NFSHomeDirectory' ] && echo 'NFSHomeDirectory: $home'"
fi
tool getent 'echo "getent: not on macOS" >&2; exit 127'
tool gh 'while [ $# -gt 0 ]; do [ "$1" = -D ] && touch "$2/paperboat-cli-0.0.0-1.x86_64.rpm"; shift; done'
tool rpm2cpio 'exit 0'
tool cpio 'mkdir -p usr/bin'
tool docker '[ "$1" = pull ] || echo "OMC v1.27.1"'
export PATH="$t/bin:$PATH" GITHUB_PATH=

scripts/sandbox-test.sh >/dev/null || fail "sandbox-test.sh failed"

mkdir "$t/x"
out=$(scripts/fetch-paperboat.sh "$t/x/../pb" v0.0.0) || fail "fetch-paperboat.sh failed"
[ "$out" = "$t/pb/usr/bin" ] && [ -d "$t/pb/usr/bin" ] || fail "fetch-paperboat.sh: $out"

scripts/sandbox.sh "$t/sb" scripts/omc-docker.sh "$t/x/../omc" "$t/x/../home" > "$t/omc.out" ||
  fail "omc-docker.sh failed: $(cat "$t/omc.out")"
grep -q "$t/home:/omc" "$t/omc/omc" && [ -d "$t/home" ] || fail "omc-docker.sh: $(cat "$t/omc/omc" 2>/dev/null)"
echo "macos-tools-test.sh: ok"
