#!/bin/bash
cd /dev/shm/k/oy_gs; while [ ! -f DUR ]; do is=$(flock kilit bash -c 'head -n1 q.txt; sed -i 1d q.txt'); [ -z "$is" ] && break; eval "$is"; done; echo BITTI >> isciler.txt
