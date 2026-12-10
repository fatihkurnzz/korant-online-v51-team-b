#!/usr/bin/env bash
# Keşif payı toplu koşucu: devam ettirilebilir (var olan tam dosya atlanır), PAR paralel (varsayılan 2), nice -n 10.
#   bash tools/kabul/kesif/kesif_pay_kos.sh <oyun-son kökü> <çıktı dizini> <işler dosyası>
# İş satırı: "<rota> <yol> <kademe> <takas> <SEED_OFFSET>"; sabit: POLICY_CAP=70 DAYS=70 STOP_AT_65=1 (H1 tanımıyla aynı politika tavanı/gün).
set -u
ROOT="$(cd "$1" && pwd)"; OUT="$2"; JOBS="$3"; P="${PAR:-2}"
HERE="$(cd "$(dirname "$0")" && pwd)"; mkdir -p "$OUT"; echo $$ > "$OUT/kos.pid"
is(){ read -r rota path tier swap seed <<<"$1"
  f="$OUT/k_o${NO_OFC:-0}_${seed}_${path}_${tier}_${swap}_${rota}.json"
  if [ -s "$f" ] && grep -q '"scope":' "$f"; then return 0; fi
  env -i NO_OFC="${NO_OFC:-0}" PATH="$PATH" NODE_PATH="${NODE_PATH:-}" LC_ALL=C.UTF-8 TZ=UTC KESIF_ROTA=$rota PATHS=$path TIERS=$tier SWAP_FACTION=$swap SEED_OFFSET=$seed POLICY_CAP=70 DAYS=70 STOP_AT_65=1 \
    nice -n 10 node --experimental-default-type=module "$HERE/kesif_ab.mjs" "$ROOT" >"$f.tmp" 2>"${f%.json}.err" && mv "$f.tmp" "$f" || echo "HATA $1" >>"$OUT/hatalar.txt"
  echo "{\"tamam\": $(ls "$OUT"/k_*.json 2>/dev/null | wc -l), \"toplam\": $(grep -cv '^\s*\(#\|$\)' "$JOBS"), \"zaman\": \"$(date -Is)\"}" > "$OUT/durum.json"; }
export -f is; export OUT ROOT HERE JOBS
grep -v '^\s*\(#\|$\)' "$JOBS" | xargs -P "$P" -I{} bash -c 'is "$@"' _ {}
echo "{\"tamam\": $(ls "$OUT"/k_*.json 2>/dev/null | wc -l), \"toplam\": $(grep -cv '^\s*\(#\|$\)' "$JOBS"), \"bitti\": true, \"hata\": $( [ -f "$OUT/hatalar.txt" ] && wc -l < "$OUT/hatalar.txt" || echo 0 ), \"zaman\": \"$(date -Is)\"}" > "$OUT/durum.json"
