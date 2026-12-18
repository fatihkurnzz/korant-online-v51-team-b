#!/bin/sh
# B4 DENEYİ 2b (ürüne girmez): E2 + ertelenen paketler sıralı, düşük öncelik, boşta başlar. Temiz, AYRI bir çalışma ağacında çalıştır:
#   git worktree add --detach /tmp/b4e2b 15e0e4a8f86432daede20f26465ef8ef01355661 && sh uygula.sh /tmp/b4e2
# Gerekli: node 22, esbuild/acorn/acorn-walk (NODE_PATH ile; örn. /opt/korant-tools/node_modules).
set -eu
D=$(cd "$(dirname "$0")" && pwd); W=$(cd "$1" && pwd)
cd "$W"
[ -z "$(git status --porcelain)" ] || { echo "çalışma ağacı temiz değil"; exit 2; }
git merge-base --is-ancestor 15e0e4a8f86432daede20f26465ef8ef01355661 HEAD || { echo "taban 15e0e4a8 değil"; exit 2; }
( cd "$D" && sha256sum -c --quiet SHA256SUMS )
git apply --check "$D/b4_e2b.patch" && git apply "$D/b4_e2b.patch"
node "$D/bol2.mjs" "$W/oyun-son" --yaz         # img/r4/{astra,kit}-{c,cs,co,e}.bin + js/b4-bol-dizin.js (üretilmiş, elle düzenlenmez)
node tools/paket/paketle.mjs >/dev/null        # pk-* ve index.html yeniden (üretilmiş)
echo "hazır: DD_YEREL=1 PORT=8814 node sunucu/sunucu.mjs; ölçüm: olc2.js (kos.sh)"
