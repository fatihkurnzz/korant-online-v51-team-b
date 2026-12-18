#!/bin/sh
# B4 DENEYİ (ürüne girmez): çekirdek/ertelenen ASTRA ve kit paketleri. Temiz, ayrı bir çalışma ağacında çalıştır.
# Kullanım: sh uygula.sh <web deposu çalışma ağacı (team-b/batu-devam 00ccf9f6 ya da sonrası, temiz)>
set -eu
D=$(cd "$(dirname "$0")" && pwd); W=$(cd "$1" && pwd)
cd "$W"
[ -z "$(git status --porcelain)" ] || { echo "çalışma ağacı temiz değil"; exit 2; }
git merge-base --is-ancestor 00ccf9f6 HEAD || { echo "taban 00ccf9f6 değil"; exit 2; }
( cd "$D" && sha256sum -c SHA256SUMS )
git apply --check "$D/b4_deney.patch" && git apply "$D/b4_deney.patch"
node "$D/bol.mjs" "$W/oyun-son" --yaz      # img/r4/{astra,kit}-{c,e}.bin + js/b4-bol-dizin.js (üretilmiş)
node tools/paket/paketle.mjs >/dev/null    # pk-* yeniden (elle düzenlenmez)
echo "hazır: DD_YEREL=1 PORT=8854 node sunucu/sunucu.mjs ile sun, tools/perf/acilis_olc.js ile ölç"
