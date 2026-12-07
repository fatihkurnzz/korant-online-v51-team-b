#!/bin/bash
# D-1/S1 ikinci deneme tarama sürücüsü (ön kayıt D1_S1_ON_KAYIT_2.md §3.1). Her aday kendi sürecinde; en çok 3 paralel.
set -u
R=/home/user/korant-online-v51-team-b; S=/tmp/claude-0/s/353143847047/scratchpad/b2t2; O=$S/tarama; KOK=$S/kok/oyun-son
P=$R/docs/B_KOORDINASYON/kanit_fable/b6/b2_tur2/s1/arac/s1m_onyukle.mjs
mkdir -p $O; cd $R
export NODE_PATH=/opt/korant-tools/node_modules:/usr/local/lib/node_modules_global
bir() { m=$1
  echo "$(date +%T) $m gear"; S1M=$m S1_KOK=$KOK KIP=gear N=64 OFF=567000001 node --import $P tools/kabul/d1/s1_olc.mjs $KOK $O/${m}_gear.jsonl; echo "$m gear rc=$?"
  echo "$(date +%T) $m zayif"; S1M=$m S1_KOK=$KOK KIP=zayif N=32 Q=0.3 OFF=568000001 node --import $P tools/kabul/d1/s1_olc.mjs $KOK $O/${m}_zayif.jsonl; echo "$m zayif rc=$?"
  echo "$(date +%T) $m esit"; S1M=$m S1_KOK=$KOK H1_EQUAL_N=8 node --import $P test/pve/b2_h1_equal.mjs $KOK > $O/${m}_esit.jsonl; echo "$m esit rc=$?"
}
for m in taban C1 C2; do bir $m > $O/$m.log 2>&1 & done
wait; echo "$(date +%T) BITTI"
