#!/bin/bash
# D-1/S1 üçüncü deneme sürücüsü (D1_S1_ON_KAYIT_3.md §5). kullanım: kos.sh <çıktı dizini> <gearOFF> <zayifOFF> <etiket=S1K> ...
set -u
C=/tmp/claude-0/s/333146627877/scratchpad/c_gorev; K=$C/kok
O=$1; GO=$2; ZO=$3; shift 3
mkdir -p $O; cd $K
export NODE_PATH=/opt/korant-tools/node_modules:/opt/node22/lib/node_modules
P=$K/tools/kabul/d1/kul_onyukle.mjs
bir() { et=${1%%=*}; s1k=${1#*=}
  echo "$(date +%T) $et gear S1K=$s1k"; S1K=$s1k KIP=gear N=256 OFF=$GO nice node tools/kabul/d1/s1_olc.mjs oyun-son $O/${et}_gear.jsonl; echo "$et gear rc=$?"
  echo "$(date +%T) $et zayif"; S1K=$s1k KIP=zayif Q=0.3 N=64 OFF=$ZO nice node tools/kabul/d1/s1_olc.mjs oyun-son $O/${et}_zayif.jsonl; echo "$et zayif rc=$?"
  echo "$(date +%T) $et esit"; S1K=$s1k S1_KOK=$K/oyun-son H1_EQUAL_N=8 nice node --import $P test/pve/b2_h1_equal.mjs oyun-son > $O/${et}_esit.jsonl; echo "$et esit rc=$?"
  echo "$(date +%T) $et bitti"
}
export -f bir; export O GO ZO K P
printf '%s\n' "$@" | xargs -P 2 -I{} bash -c 'bir "$1" > $O/${1%%=*}.log 2>&1' _ {}
echo "$(date +%T) BITTI"
