#!/bin/bash
S=/tmp/claude-0/s/353143847047/scratchpad; cd /home/user/korant-online-v51-team-b
export NODE_PATH=/opt/korant-tools/node_modules:/usr/local/lib/node_modules_global
for c in "0 0.5 x" "2 0.05 x" "2 0.1 x" "20 0.1 x" "10 0.03 x" "30 0.25 x" "2 0.2 10"; do
  set -- $c; E=$1; ST=$2; CP=$3; [ "$CP" = x ] && CP=
  ad="E${E}_s${ST}_c${3}"
  echo "$(date +%T) $ad"
  ENRAGE=$E S1STEP=$ST S1CAP=$CP KIP=gear N=32 OFF=565000001 node --import $S/kesif/k_onyukle.mjs tools/kabul/d1/s1_olc.mjs $S/kesif/oyun-son $S/kesif/$ad.jsonl
done
echo BITTI
