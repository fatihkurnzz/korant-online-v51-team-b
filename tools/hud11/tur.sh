#!/bin/bash
# V51 HUD v11 — iki halkın 667×375@2x demo çekimi + ölçüm. Kullanım: bash tools/hud11/tur.sh <çıktı dizini> [kaynak.html|""] [ek olc.js bayrakları]
set -e; cd "$(dirname "$0")/../.."; export NODE_PATH=/opt/korant-tools/node_modules:/opt/node22/lib/node_modules
D=${1:?dizin}; SAYFA=${2-kaynak.html}; shift; shift || true; mkdir -p "$D"
node tools/hud11/olc.js sancak "$D/sancak_667x375.png" 667 375 2 --demo --kutular "$D/sancak_kutu.json" ${SAYFA:+--sayfa $SAYFA} "$@" &
node tools/hud11/olc.js ocak "$D/ocak_667x375.png" 667 375 2 --demo --kutular "$D/ocak_kutu.json" ${SAYFA:+--sayfa $SAYFA} "$@" & wait
python3 -I tools/hud11/ssim.py "$D/sancak_667x375.png" "$D/ocak_667x375.png" "$D/olcum.json" --isi "$D"
