#!/bin/bash
# kullanım: kuyruk2.sh dosya — her satır: ad|kök|ENV atamaları (kök: oyun-son dizini, test/denge'ye göre) — çıktı varsa atlanır
cd /home/claude/wt3/b_sur/test/denge
K=../../docs/fable/kanit/kok
while IFS='|' read -r ad kok envs; do
  [ -z "$ad" ] && continue
  case "$ad" in \#*) continue;; esac
  [ -s $K/$ad.json ] && continue
  env $envs nice -n 10 node ../../tools/denge/meydan_kalibre.mjs $kok > $K/$ad.json.tmp 2> $K/$ad.log && mv $K/$ad.json.tmp $K/$ad.json
done < "$1"
