#!/bin/bash
# İnceltme: spk3 satırlarından başlayıp büyük örneklemle (N=120 farklı kurulum çifti, kalibrasyon tohumu 347 milyon) 5 düzeltme adımı.
cd /home/claude/korant_work/r28
(echo 12; echo 30; echo 50; echo 65; seq 13 29; seq 31 49; seq 51 64) | xargs -P2 -I{} sh -c '[ -s spk5/L{}.json ] || (START=1 SPEC=1 LEVEL={} N=120 ITER=10 PITER=0 DAMP=0.7 OFF=348000000 nice -n 5 node /home/claude/kal_kok3/tools/denge/meydan_kalibre.mjs /home/claude/kal_kok3 > spk5/L{}.tmp 2> spk5/L{}.err && mv spk5/L{}.tmp spk5/L{}.json)'
echo BITTI > spk5/DONE
