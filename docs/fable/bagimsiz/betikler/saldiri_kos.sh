#!/bin/bash
# Ayrı sunucu sürecini (port 8922, DD_FILE geçici, yapay dünya kapalı) açar, saldırı betiğini koşar, sunucuyu kapatır.
K=${1:-$(cd "$(dirname "$0")/../../../.." && pwd)}; OUT=${2:-/tmp/v_atak_cikti}; mkdir -p $OUT /tmp/v_atak; rm -f /tmp/v_atak/dunya.json
( cd $K/sunucu; DD_FILE=/tmp/v_atak/dunya.json PORT=8922 DD_BOTS=0 DD_BUILD=v-atak exec node sunucu.mjs ) > $OUT/sunucu.log 2>&1 & echo $! > /tmp/v_atak/pid; sleep 2; echo "sunucu pid $(cat /tmp/v_atak/pid)" >> $OUT/saldiri.err
node $K/docs/fable/bagimsiz/betikler/saldiri.mjs http://127.0.0.1:8922 $K/oyun-son > $OUT/saldiri.json 2> $OUT/saldiri.err; echo "cikis $?" >> $OUT/saldiri.err
kill $(cat /tmp/v_atak/pid) 2>/dev/null
