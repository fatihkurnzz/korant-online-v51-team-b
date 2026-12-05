#!/usr/bin/env bash
set -euo pipefail
src=$(git -C "${1:?aday çalışma ağacı}" rev-parse --show-toplevel)
rev=$(git -C "$src" rev-parse HEAD)
dest=$(realpath -m "${2:?yeni yayın dizini}")
if [[ -e "$dest" ]]; then printf 'Yayın dizini yeni olmalı: %s\n' "$dest" >&2; exit 2; fi
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
git -C "$src" archive "$rev" oyun-son tools/paket test/statik | tar -xf - -C "$tmp"
# Paketleyicinin mevcut test dışa aktarım mekanizması. Yalnız geçici kopyada.
cat > "$tmp/tools/b3-test-exports.mjs" <<'EXPORTS'
import('/js/ui-core.js');
import('/js/audio.js');
import('/js/api.js');
EXPORTS
(
  cd "$tmp"
  node tools/paket/paketle.mjs oyun-son
  node tools/paket/yayin.mjs kopya "$dest" oyun-son >&2
)
(
  cd "$dest"
  find . -type f -print0 | LC_ALL=C sort -z | xargs -0 sha256sum > "$tmp/publication"
  mv "$tmp/publication" PUBLICATION.sha256
  printf '%s\n' "$rev" > SOURCE_SHA
)
