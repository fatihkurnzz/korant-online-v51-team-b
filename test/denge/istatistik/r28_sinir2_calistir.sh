#!/bin/bash
# Kullanım: r28_sinir2_calistir.sh FAZ  (FAZ=1: OFF=995000000, FAZ=2: OFF=996000000); seviyeler $LEVELS (varsayılan "14 31 32 53")
# Devam ettirilebilir (çıktı varsa atla; .tmp -> mv), en çok 2 paralel, nice -n 10. Ham satırlar $HAM (depo dışı), commit edilmez.
set -u
FAZ=${1:-1}; LEVELS=${LEVELS:-"14 31 32 53"}
case $FAZ in 1) OFF=995000000;; 2) OFF=996000000;; *) echo faz; exit 2;; esac
ROOT=$(cd "$(dirname "$0")/../../.." && pwd); HAM=${HAM:-/home/claude/wt4/s_ist_ham}; mkdir -p "$HAM"
run(){ L=$1; out="$HAM/L${L}_off${OFF}_n1000.json"; [ -s "$out" ] && { echo "atla L$L"; return; }
  ( cd "$ROOT/test/denge" && LEVEL=$L N=1000 OFF=$OFF nice -n 10 node r28_actual.mjs ../../oyun-son > "$out.tmp" 2> "$out.err" ) && mv "$out.tmp" "$out" && echo "bitti L$L"; }
export -f run; export OFF HAM ROOT
printf '%s\n' $LEVELS | xargs -P 2 -I{} bash -c 'run {}'
