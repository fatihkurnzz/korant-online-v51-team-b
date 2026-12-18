#!/bin/sh
cd "$(dirname "$0")"; export NODE_PATH=/opt/node22/lib/node_modules KALICI=1 AG=yavas4g CPU=4 VW=667x375
for yol in donen0 donen1 yeni0; do
  case $yol in donen0) Y=0; I=0;; donen1) Y=0; I=1;; yeni0) Y=1; I=0;; esac
  for k in urun:8811 e1:8813 e2:8812; do a=${k%%:*}; p=${k##*:}
    echo "== $a $yol $(date +%T) yük $(cut -d' ' -f1 /proc/loadavg)"
    YENI=$Y IRK=$I ETIKET="$a $yol" node olc2.js http://localhost:$p/ olcum/${a}_$yol.json 3 2>&1 | grep -E '^#|MEDYAN|HATA'
  done
done
echo BITTI
