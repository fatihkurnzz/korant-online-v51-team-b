#!/bin/bash
# Önce istenen 32 karakter, sonra karşılaştırma kolları (hic, serbest: 16'şar). Her kol bitince ham veri diske sıkıştırılır.
S=/tmp/claude-0/s/333146627877/scratchpad; K=$S/oynanis/kesif8; B=$S/oynanis/biriktir; G=/dev/shm/k/oy_b; cd $G; mkdir -p $K/ham
grep -v "^birik alaz 1$" $B/q_birik.txt | xargs -P4 -L1 $G/kos_b.sh
while pgrep -f "yol.dll kos alaz 1 " >/dev/null; do sleep 2; done
tar -C $G/k --exclude=an -cJf $K/ham/ham_birik.tar.xz birik; echo ASIL_BITTI >> $G/ilerleme.txt
xargs -P4 -L1 $G/kos_b.sh < $B/q_kars.txt
tar -C $G/k --exclude=an -cJf $K/ham/ham_kars.tar.xz hic serbest; echo HEPSI_BITTI >> $G/ilerleme.txt
