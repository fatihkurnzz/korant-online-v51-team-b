#!/usr/bin/env bash
# Tek halk için tarayıcı duman turu + hüküm (test/calistir.sh çağırır). Çıkış 0 = GECTI.
#   bash test/tarayici/duman_kos.sh <halk> <çıktı.json> <günlük.txt> [W=880] [H=406]
# Eski koşunun çıktısı TAZE KANIT SAYILMAZ: çıktı dosyası koşudan önce silinir; silinemezse, alt süreç sıfırdan farklı
# kodla biterse ya da yeni çıktıyı yazmazsa hüküm KALDI'dır (eski döngü yalnız JSON'a bakıyordu: süreç çökse bile önceki
# koşunun yeşil dosyası geçti sayılıyordu). Playwright NODE_PATH'ten çözülür (calistir.sh'ın öbür tarayıcı adımlarıyla aynı).
# DUMAN_JS: yalnız test/birim/duman_taze_kanit.mjs sahte süreç koymak için kullanır.
set -u
r="${1:?halk}"; out="${2:?çıktı}"; gunluk="${3:?günlük}"; W="${4:-880}"; H="${5:-406}"
BURASI="$(cd "$(dirname "$0")" && pwd)"
rm -f -- "$out" || exit 1
[ ! -e "$out" ] || exit 1
NODE_PATH="${NODE_PATH:-/opt/npm-tools/node_modules}" node "${DUMAN_JS:-$BURASI/duman.js}" "$r" "$out" "$W" "$H" yok >"$gunluk" 2>&1 || { echo "duman süreci sıfırdan farklı kodla bitti: $?" >>"$gunluk"; exit 1; }
node "$BURASI/duman_hukum.js" "$out" "$r" "$W" "$H" 2>>"$gunluk"
