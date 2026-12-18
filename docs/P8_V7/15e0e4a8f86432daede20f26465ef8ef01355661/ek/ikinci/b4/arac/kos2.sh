#!/bin/sh
# ikinci küme: E2b (sıralı, düşük öncelikli ertelenen) üç yolda + E1 dönen Elentha yeniden (ertelenen bitişi DD_R4 ile beklenir)
cd "$(dirname "$0")"; while ! grep -q BITTI kos.log; do sleep 20; done
export NODE_PATH=/opt/node22/lib/node_modules KALICI=1 AG=yavas4g CPU=4 VW=667x375
for k in e2b:8814:donen0 e1b:8813:donen0 e2b:8814:donen1 e2b:8814:yeni0; do a=$(echo $k|cut -d: -f1); p=$(echo $k|cut -d: -f2); yol=$(echo $k|cut -d: -f3)
  case $yol in donen0) Y=0; I=0;; donen1) Y=0; I=1;; yeni0) Y=1; I=0;; esac
  echo "== $a $yol $(date +%T) yük $(cut -d' ' -f1 /proc/loadavg)"
  YENI=$Y IRK=$I ETIKET="$a $yol" node olc3.js http://localhost:$p/ olcum/${a}_$yol.json 3 2>&1 | grep -E '^#|MEDYAN|HATA'
done
echo BITTI
