#!/bin/bash
cd /tmp/claude-0/s/333146627877/scratchpad/denge2
until grep -q BITTI ilerleme.txt 2>/dev/null; do sleep 3; done
xargs -P 4 -L 1 ./bir.sh < ek_kuyruk.txt; echo EKBITTI >> ilerleme.txt
