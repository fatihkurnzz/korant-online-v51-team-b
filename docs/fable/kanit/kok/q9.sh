#!/bin/bash
while kill -0 26897 2>/dev/null; do sleep 15; done
/tmp/kuyruk2.sh /tmp/q10.txt
cd /home/claude/wt3/b_sur; O=/home/claude/scratch/pve
for s in stage depth kule; do for taraf in once sonra; do kok=/home/claude/scratch/os_orig; [ $taraf = sonra ] && kok=/home/claude/wt3/b_sur/oyun-son
  [ -s $O/${s}_$taraf.json ] && continue
  OFF=7900000 N=8 nice -n 10 node --experimental-default-type=module test/pve/olc.mjs $kok $s $O/${s}_$taraf.json > $O/${s}_$taraf.txt 2> $O/${s}_$taraf.err
done; done
echo bitti > $O/BITTI
