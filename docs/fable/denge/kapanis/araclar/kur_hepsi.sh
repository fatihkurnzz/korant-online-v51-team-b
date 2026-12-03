#!/bin/bash
# Kurulum freni kalibrasyonu: 54 seviye, N=50 farklı kurulum çifti, kalibrasyon tohumu 351 milyon.
cd /home/claude/korant_work/r28; mkdir -p kur
(echo 12; echo 30; echo 50; echo 65; seq 13 29; seq 31 49; seq 51 64) | xargs -P2 -I{} sh -c '[ -s kur/L{}.json ] || (KUR=1 LEVEL={} N=40 ITER=3 OFF=351000000 nice -n 5 node /home/claude/kal_kok4/tools/denge/meydan_kalibre.mjs /home/claude/kal_kok4 > kur/L{}.tmp 2> kur/L{}.err && mv kur/L{}.tmp kur/L{}.json)'
echo BITTI > kur/DONE
