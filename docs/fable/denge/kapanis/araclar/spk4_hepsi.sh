#!/bin/bash
# İnceltme: spk3 satırlarından başlayıp büyük örneklemle (N=120 farklı kurulum çifti, kalibrasyon tohumu 347 milyon) 5 düzeltme adımı.
cd /home/claude/korant_work/r28
(echo 12; echo 30; echo 50; echo 65; seq 13 29; seq 31 49; seq 51 64) | xargs -P2 -I{} sh -c '[ -s spk4/L{}.json ] || (START=1 SPEC=1 LEVEL={} N=120 ITER=1 PITER=2 DAMP=0.7 OFF=347000000 nice -n 5 node /home/claude/kal_kok2/tools/denge/meydan_kalibre.mjs /home/claude/kal_kok2 > spk4/L{}.tmp 2> spk4/L{}.err && mv spk4/L{}.tmp spk4/L{}.json)'
echo BITTI > spk4/DONE
