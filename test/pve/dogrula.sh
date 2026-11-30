#!/usr/bin/env bash
# Önce/sonra karşılaştırması bağımsız tohumlarla: aynı OFF iki kökte (eski kaynak ve güncel kaynak) koşulur.
# Kullanım: bash test/pve/dogrula.sh <eski-oyun-son> <yeni-oyun-son> <çıktı-dizini> [OFF]
#   eski kök: git archive <commit> oyun-son/shared | tar -x -C <dizin>  (yalnız shared/ gerekir)
set -u
KOK="$(cd "$(dirname "$0")/../.." && pwd)"; ONCE="$1"; SONRA="$2"; OUT="$3"; OFF="${4:-7900000}"; mkdir -p "$OUT"
NODE="node --experimental-default-type=module"
for s in ${SYSTEMS:-stage tier depth kule seal rift well baskin clanboss}; do
  case $s in stage|tier) n=${NS:-16};; baskin|clanboss) n=${NE:-16};; *) n=${ND:-24};; esac
  for taraf in once sonra; do kok=$ONCE; [ $taraf = sonra ] && kok=$SONRA
    env OFF=$OFF N=$n $NODE "$KOK/test/pve/olc.mjs" "$kok" $s "$OUT/${s}_$taraf.json" > "$OUT/${s}_$taraf.txt" 2> "$OUT/${s}_$taraf.err" || echo "HATA $s $taraf" >> "$OUT/hatalar.txt"
  done
done
for taraf in once sonra; do kok=$ONCE; [ $taraf = sonra ] && kok=$SONRA
  OFF=$((OFF+11)) N=16 $NODE "$KOK/test/pve/merdiven.mjs" "$kok" "$OUT/merdiven_kule_$taraf.json" > "$OUT/merdiven_kule_$taraf.txt" 2>&1
done
echo bitti > "$OUT/BITTI"
