#!/usr/bin/env bash
set -euo pipefail
repo=$(git -C "$(dirname "$0")" rev-parse --show-toplevel)
proof="$repo/docs/B_KOORDINASYON_ROL/codex/b3-dalga1-checkpoint"
candidate=3f943b735f71eb454501f3ca4470adc5fbabff3e
resume=$(mktemp -d /workspace/scratch/korant-b3-devam.XXXXXX)
tree=/workspace/scratch/korant-b3-neon-3f943b7
package=/workspace/scratch/korant-b3-aday-paket
export NODE_PATH="${NODE_PATH:-/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules}"
(cd "$proof" && sha256sum --quiet -c SHA256SUMS)
tar -xzf "$proof/ham-checkpoint.tar.gz" -C "$resume"
if ! git -C "$tree" rev-parse --verify HEAD >/dev/null 2>&1; then
  git -C "$repo" fetch origin "$candidate"
  git -C "$repo" worktree add --detach "$tree" "$candidate"
fi
if ! [[ -f "$package/PUBLICATION.sha256" ]]; then
  package="$resume/paket"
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
cmp "$package/PUBLICATION.sha256" "$repo/docs/B_KOORDINASYON_ROL/codex/b3-dalga1-aday-paket/PUBLICATION.sha256"
rc=0
B3_PUBLICATION="$package" bash "$repo/test/tarayici/b3/matris.sh" "$tree" "$resume/aday" /usr/bin/chromium || rc=$?
python3 "$repo/test/tarayici/b3/topla.py" "$resume/aday" "$resume/yayin"
printf 'Kanıt %s\n' "$resume/yayin"
exit "$rc"
