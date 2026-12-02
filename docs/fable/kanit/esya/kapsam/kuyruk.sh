#!/bin/bash
# kullanım: kuyruk.sh <etiket> <kök> <tür: r28|r29> [seviyeler]
# devam ettirilebilir: tamamlanmış (boş olmayan + .ok) çıktıları atlar
E=$1; K=$2; T=$3; LV=${4:-$(seq 12 65)}
O=/tmp/k_esya_is/kapsam/$E; mkdir -p $O
cd /home/claude/wt4/k_esya/test/denge
for L in $LV; do
  f=$O/${T}_L$L.json
  [ -f $f.ok ] && continue
  if [ $T = r28 ]; then
    LEVEL=$L N=4 OFF=989500000 nice -n 10 node r28_actual.mjs $K > $f 2> $O/${T}_L$L.err && touch $f.ok
  else
    OLCUM=1 LEVEL=$L N=4 NT=2 OFF=989500000 nice -n 10 node ../../tools/denge/meydan_kalibre.mjs $K > $f 2> $O/${T}_L$L.err && touch $f.ok
  fi
done
echo BITTI $E $T
