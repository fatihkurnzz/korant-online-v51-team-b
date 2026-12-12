#!/usr/bin/env bash
# Fable PvE ölçüm matrisinin tamamı (tek süreç, sırayla). Kullanım: bash test/pve/matris.sh <çıktı-dizini> [OFF]
# Ayar için kullanılan ofset ile doğrulama ofseti AYRI olmalıdır (rapor: docs/fable/PVE_TOPLU_SAVAS.md).
set -u
KOK="$(cd "$(dirname "$0")/../.." && pwd)"; OUT="${1:?çıktı dizini}"; OFF="${2:-7100000}"; mkdir -p "$OUT"
NODE="node --experimental-default-type=module"
run(){ local s=$1 n=$2; shift 2; env OFF=$OFF N=$n "$@" $NODE "$KOK/test/pve/olc.mjs" "$KOK/oyun-son" $s "$OUT/$s.json" > "$OUT/$s.txt" 2> "$OUT/$s.err" || echo "HATA $s" >> "$OUT/hatalar.txt"; }
for s in ${SYSTEMS:-stage tier depth kule seal rift well baskin clanboss akin banner anit siege}; do
  case $s in stage|tier) run $s ${NS:-16};; baskin|clanboss|akin) run $s ${NE:-16};; *) run $s ${ND:-24};; esac
done
echo bitti > "$OUT/BITTI"
