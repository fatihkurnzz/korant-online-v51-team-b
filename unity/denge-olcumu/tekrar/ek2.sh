#!/bin/bash
cd /tmp/claude-0/s/333146627877/scratchpad/denge2
xargs -P 2 -L 1 dog/dog0.sh < dog/kuyruk0.txt; echo SIFIRBITTI >> dog/ilerleme0.txt
until grep -q EKBITTI ilerleme.txt; do sleep 3; done
xargs -P 4 -L 1 ./bir.sh < ek2_kuyruk.txt; echo EK2SON >> ilerleme.txt
