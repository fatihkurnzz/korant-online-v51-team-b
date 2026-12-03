#!/bin/bash
# Nihai bağımsız kabul: 54 seviye × 200 tohum çifti. Tohumlar kalibrasyondan ayrıdır (kalibrasyon 300–341 milyon; kabul 980 ve 985 milyon).
# kullanım: nihai_kabul.sh r28|r29 [paralel]
cd /home/claude/korant_work/r28; K=/home/claude/kabul_kok; mkdir -p nihai; tur=$1; par=${2:-2}
sira="12 30 50 65 20 19 49 40 $(seq 13 18) $(seq 21 29) $(seq 31 39) $(seq 41 48) $(seq 51 64)"
if [ "$tur" = r28 ]; then
  for L in $sira; do echo $L; done | xargs -P$par -I{} sh -c "[ -s nihai/r28_L{}.json ] || (LEVEL={} N=200 OFF=980000000 node $K/test/denge/r28_actual.mjs $K/oyun-son > nihai/r28_L{}.tmp 2> nihai/r28_L{}.err && mv nihai/r28_L{}.tmp nihai/r28_L{}.json)"
else
  for L in $sira; do echo $L; done | xargs -P$par -I{} sh -c "[ -s nihai/r29_L{}.json ] || (OLCUM=1 LEVEL={} N=200 NT=5 OFF=985000000 node $K/tools/denge/meydan_kalibre.mjs $K/oyun-son > nihai/r29_L{}.tmp 2> nihai/r29_L{}.err && mv nihai/r29_L{}.tmp nihai/r29_L{}.json)"
fi
echo BITTI > nihai/DONE_$tur
