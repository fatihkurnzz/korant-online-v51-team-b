#!/bin/bash
# D-1/S1 tarama sürücüsü (ön kayıt §4 adım 1-2); tek süreç
set -u
S=/tmp/claude-0/s/353143847047/scratchpad; O=$S/d1/tarama
cd /home/user/korant-online-v51-team-b
export NODE_PATH=/opt/korant-tools/node_modules:/usr/local/lib/node_modules_global
for E in 0 50 44 38; do
  echo "$(date +%T) E=$E gear" 
  ENRAGE=$E KIP=gear N=64 OFF=561000001 node tools/kabul/d1/s1_olc.mjs oyun-son $O/E${E}_gear.jsonl; echo "rc=$?"
  echo "$(date +%T) E=$E zayif"
  ENRAGE=$E KIP=zayif N=32 OFF=563000001 node tools/kabul/d1/s1_olc.mjs oyun-son $O/E${E}_zayif.jsonl; echo "rc=$?"
  echo "$(date +%T) E=$E esit"
  ENRAGE=$E S1_KOK=oyun-son H1_EQUAL_N=8 node --import ./tools/kabul/d1/ofke_onyukle.mjs test/pve/b2_h1_equal.mjs oyun-son > $O/E${E}_esit.jsonl; echo "rc=$?"
done
echo "$(date +%T) BITTI"
