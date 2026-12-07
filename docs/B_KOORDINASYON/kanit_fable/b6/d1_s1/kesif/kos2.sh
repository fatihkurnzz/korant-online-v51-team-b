#!/bin/bash
S=/tmp/claude-0/s/353143847047/scratchpad; cd /home/user/korant-online-v51-team-b
export NODE_PATH=/opt/korant-tools/node_modules:/usr/local/lib/node_modules_global
for c in "2.5 6" "4 6" "3 8" "6 10"; do
  set -- $c; ad="H_m${1}_cd${2}"; echo "$(date +%T) $ad"
  HM=$1 HCD=$2 KIP=gear N=32 OFF=565000001 node --import $S/kesif/h_onyukle.mjs tools/kabul/d1/s1_olc.mjs $S/kesif/oyun-son $S/kesif/$ad.jsonl
done
echo BITTI
