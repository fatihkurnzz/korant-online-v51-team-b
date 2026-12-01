#!/usr/bin/env bash
# XP3 (65. seviye süresi) toplu koşucu: devam ettirilebilir, en çok 2 paralel, nice -n 10.
#   bash test/pve/xp3_kos.sh <oyun-son kökü> <çıktı dizini> <işler dosyası>
# İşler dosyası satırı: "<yol> <kademe> <POLICY_CAP> <SEED_OFFSET> [DAYS] [STOP_AT_65]"  (varsayılan DAYS=70, STOP_AT_65=1)
# SNAPDIR verilirse (XP_SCRIPT=EKONOMI_65.mjs ile) günlük oyuncu anlık görüntüleri oraya yazılır.
# Her iş <çıktı>/xp_<cap>_<seed>_<yol>_<kademe>.json yazar (önce .tmp, bitince mv): var olan tam dosya atlanır,
# yani ortam yeniden başlarsa aynı komut kaldığı yerden sürer.
set -u
ROOT="$(cd "$1" && pwd)"; OUT="$2"; JOBS="$3"; P="${PAR:-2}"
HERE="$(cd "$(dirname "$0")" && pwd)"; mkdir -p "$OUT"; echo $$ > "$OUT/kos.pid" # durdurma: setsid ile başlatıldıysa kill -- -$(cat kos.pid)
is(){ read -r path tier cap seed days stop <<<"$1"; days=${days:-70}; stop=${stop:-1}
  f="$OUT/xp_${cap}_${seed}_${path}_${tier}${2:-}.json"; [ "$stop" = 1 ] || f="${f%.json}_d${days}.json"
  if [ -s "$f" ] && grep -q '"scope":' "$f"; then return 0; fi
  snap=""; if [ -n "${SNAPDIR:-}" ]; then snap="$SNAPDIR/snap_${cap}_${seed}_${path}_${tier}.jsonl"; rm -f "$snap"; fi
  SNAP=$snap PATHS=$path TIERS=$tier POLICY_CAP=$cap SEED_OFFSET=$seed DAYS=$days STOP_AT_65=$([ "$stop" = 1 ] && echo 1 || echo 0) \
    nice -n 10 node --experimental-default-type=module "$HERE/${XP_SCRIPT:-XP_POLICY.mjs}" "$ROOT" >"$f.tmp" 2>"${f%.json}.err" && mv "$f.tmp" "$f" || echo "HATA $1" >>"$OUT/hatalar.txt"; }
export -f is; export OUT ROOT HERE SNAPDIR XP_SCRIPT
grep -v '^\s*\(#\|$\)' "$JOBS" | xargs -P "$P" -I{} bash -c 'is "$@"' _ {}
echo "bitti: $(ls "$OUT"/xp_*.json 2>/dev/null | wc -l) dosya" >&2
