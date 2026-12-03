#!/usr/bin/env bash
# Korant ses denetimi — yeniden üretim (Faz 3 / g_ses). ÖLÇÜMDÜR, dinleme kabulü DEĞİLDİR. Oyun kodu/verisine yazmaz.
#   bash test/ses/yeniden_uret.sh [--testler] [oyun-son] [kaynak_kok] [girdiler]
#   --testler : mevcut ses testlerini de koşturur (birim + Playwright; statik sunucu PORT 8807, NODE_PATH=/opt/npm-tools/node_modules)
# Gerekli: node >= 22, python3 + numpy + scipy, ffmpeg/ffprobe. Süre: ölçüm ≈ 8 dk (2 çekirdek), testler ≈ 6 dk.
# Çıktı: docs/fable/ses/SES_MANIFEST.json, docs/fable/ses/lisans_kayitlari/ ; test günlükleri: $LOG (varsayılan /tmp/ses_denetim_log)
set -u
KOK="$(cd "$(dirname "$0")/../.." && pwd)"
TEST=0; [ "${1:-}" = "--testler" ] && { TEST=1; shift; }
OYUN="$(cd "${1:-$KOK/oyun-son}" && pwd)"
KAYNAK="${2:-/home/claude/korant_work/ses}"
GIRDI="${3:-/home/claude/korant_src/TUM/GIRDILER}"
LOG="${LOG:-/tmp/ses_denetim_log}"; mkdir -p "$LOG"
cd "$KOK"
node --experimental-default-type=module test/ses/ses_baglanti.mjs "$OYUN" "$LOG/baglanti.json" || exit 1
python3 -I test/ses/ses_manifest.py "$OYUN" "$LOG/baglanti.json" "$KOK/docs/fable/ses" "$KAYNAK" "$GIRDI" || exit 1
if [ "$TEST" = 1 ]; then
  export NODE_PATH="${NODE_PATH:-/opt/npm-tools/node_modules}"
  S=0; r() { n=$1; shift; "$@" >"$LOG/$n.txt" 2>&1; c=$?; echo "$n çıkış=$c"; [ $c -eq 0 ] || S=1; }
  r ses_denetim node --experimental-default-type=module test/birim/ses_denetim.mjs "$OYUN"
  r v51_ses node --experimental-default-type=module test/birim/v51_ses.mjs "$OYUN"
  python3 -m http.server 8807 -d "$OYUN" >/dev/null 2>&1 & SRV=$!; sleep 1
  r ses_dongu env PORT=8775 timeout 600 node test/tarayici/ses_dongu.js "$LOG/ses_dongu.json" 4
  r ses_grafik env PORT=8807 timeout "${TEST_TAVAN:-7200}" node test/tarayici/ses_grafik.js "$LOG/ses_grafik.json"
  for h in sancak ocak; do r "v51_yaratik_$h" env PORT=8807 timeout "${TEST_TAVAN:-7200}" node test/tarayici/v51_ses_yaratik.js $h "$LOG/v51_$h.json"; done
  kill $SRV 2>/dev/null
  exit $S
fi
