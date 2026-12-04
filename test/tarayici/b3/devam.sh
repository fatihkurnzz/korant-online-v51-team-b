#!/usr/bin/env bash
set -euo pipefail
repo=$(git -C "$(dirname "$0")" rev-parse --show-toplevel)
role="$repo/docs/B_KOORDINASYON_ROL/codex"
proof="$role/b3-dalga1-v5-paket"
checkpoint="$role/b3-dalga1-v5-checkpoint"
candidate=$(<"$proof/SOURCE_SHA")
run="${B3_WORK_DIR:-/workspace/scratch/korant-b3-v5}"
tree="$run/source"
package="$run/package"
mkdir -p "$run/raw"
export NODE_PATH="${NODE_PATH:-/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules}"
(cd "$proof" && sha256sum --quiet -c SHA256SUMS)
if [[ -f "$checkpoint/ham-checkpoint.tar.gz" ]]; then
  (cd "$checkpoint" && sha256sum --quiet -c SHA256SUMS)
  tar --skip-old-files -xzf "$checkpoint/ham-checkpoint.tar.gz" -C "$run/raw"
fi
if ! git -C "$tree" rev-parse --verify HEAD >/dev/null 2>&1; then
  git -C "$repo" fetch origin "$candidate"
  git -C "$repo" worktree add --detach "$tree" "$candidate"
fi
test "$(git -C "$tree" rev-parse HEAD)" = "$candidate"
if ! [[ -f "$package/PUBLICATION.sha256" ]]; then
  mkdir -p "$package"
  git -C "$repo" archive "$candidate" oyun-son tools/paket test/statik | tar -xf - -C "$package"
  (
    cd "$package"
    NODE_PATH="${B3_BUILD_NODE_PATH:-/workspace/scratch/korant-tools/node_modules}" node tools/paket/paketle.mjs > build.json
    node test/statik/paket_taze.mjs oyun-son > package-check.json
    find oyun-son -type f -print0 | LC_ALL=C sort -z | xargs -0 sha256sum > PUBLICATION.sha256
    printf '%s\n' "$candidate" > SOURCE_SHA
  )
fi
cmp "$package/PUBLICATION.sha256" "$proof/PUBLICATION.sha256"
rc=0
B3_JOBS="${B3_JOBS:-2}" B3_PUBLICATION="$package" bash "$repo/test/tarayici/b3/matris.sh" "$tree" "$run/raw" /usr/bin/chromium || rc=$?
python3 "$repo/test/tarayici/b3/topla.py" "$run/raw" "$run/yayin"
printf 'Kanıt %s\n' "$run/yayin"
exit "$rc"
