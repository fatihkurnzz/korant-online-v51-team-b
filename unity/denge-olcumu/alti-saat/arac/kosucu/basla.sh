#!/bin/bash
until grep -q HEPSI_BITTI /dev/shm/k/psz/et/ilerleme.txt; do sleep 2; done
for i in 1 2 3 4; do setsid nohup bash /dev/shm/k/b6/isci.sh > /dev/shm/k/b6/isci$i.log 2>&1 & done
