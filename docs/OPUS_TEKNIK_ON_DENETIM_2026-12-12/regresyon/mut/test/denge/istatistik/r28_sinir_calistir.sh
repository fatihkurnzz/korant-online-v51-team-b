#!/bin/bash
# Kullanım: r28_sinir_calistir.sh FAZ   (FAZ=1: OFF=991000000, FAZ=2: OFF=992000000)  seviyeler: $LEVELS (varsayılan "27 45 54 57")
# Devam ettirilebilir: çıktı varsa atlanır; .tmp -> mv. En çok 2 paralel, nice -n 10.
# Ham satırlar $HAM dizinine (varsayılan /home/claude/wt3/a_r28_ham, depo dışı) yazılır; commit EDİLMEZ.
set -u
FAZ=${1:-1}; LEVELS=${LEVELS:-"27 45 54 57"}
case $FAZ in 1) OFF=991000000;; 2) OFF=992000000;; *) echo faz; exit 2;; esac
ROOT=$(cd "$(dirname "$0")/../../.." && pwd); HAM=${HAM:-/home/claude/wt3/a_r28_ham}; mkdir -p "$HAM"
run(){ L=$1; out="$HAM/L${L}_off${OFF}_n1000.json"; [ -s "$out" ] && { echo "atla L$L"; return; }
  ( cd "$ROOT/test/denge" && LEVEL=$L N=1000 OFF=$OFF nice -n 10 node r28_actual.mjs ../../oyun-son > "$out.tmp" 2> "$out.err" ) && mv "$out.tmp" "$out" && echo "bitti L$L"; }
export -f run; export OFF HAM ROOT
printf '%s\n' $LEVELS | xargs -P 2 -I{} bash -c 'run {}'
