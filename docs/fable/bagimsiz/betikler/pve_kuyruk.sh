#!/bin/bash
# Madde 3: PvE/toplu savaş iddialarını YENİ tohumla (9900000+) yeniden ölç. Sıralı, devam ettirilebilir (çıktı varsa atlanır).
K=${1:-$(cd "$(dirname "$0")/../../../.." && pwd)}; O=${2:-/tmp/vout/pve}; mkdir -p $O; cd $K
N="nice -n 12 node --experimental-default-type=module"
adim(){ ad=$1; shift; [ -s $O/$ad.done ] && return; echo "start $ad $(date +%T) load $(cut -d' ' -f1-3 /proc/loadavg)" >> $O/log; "$@" > $O/$ad.txt 2> $O/$ad.err; echo "exit $? $ad $(date +%T)" >> $O/log; touch $O/$ad.done; }
adim sancak env N=120 OFF=9900000 SPECS="banner:50:sur:yaran:0.8:equal;banner:65:sur:yaran:0.8:equal;banner:50:sur:yaran:0.3:equal;banner:65:sur:yaran:0.3:equal" $N test/pve/grup_rol.mjs oyun-son $O/sancak.json
adim akin env N=16 OFF=9900000 $N test/pve/olc.mjs oyun-son akin $O/akin.json
adim hisar env N=24 OFF=9900000 $N test/pve/olc.mjs oyun-son siege $O/siege.json
adim avci env LEVELS=25,40 GEAR=standard4 N=192 OFF=9900000 $N test/pve/ayar_avci5.mjs oyun-son $O/avci.jsonl
adim kule env MODE=kule N=96 OFF=9900000 FLOORS=60,70,80,90,100,110,120,130 PATHS=sur,yaran,agu,nisanci,otaci,bozan,alaz,boran GEAR=rare5,rare7 $N test/pve/merdiven.mjs oyun-son $O/kule.json
adim nobet env N=48 OFF=9900000 QS=0.3,0.55 $N test/pve/nobet_coop.mjs oyun-son 50 $O/nobet_coop.json
echo BITTI >> $O/log
