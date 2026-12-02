#!/usr/bin/env bash
cd /home/claude/wt4/o_reg; R=docs/fable/regresyon
for i in 1 2 3; do N=1 FIXED=1 $R/yuk.sh 4 pvpn1_y4_$i 1500 node --experimental-default-type=module test/kabul/a01/TESTLER/KORANT_V11_PVP_DISPATCH.mjs oyun-son; done
echo BITTI > $R/ham_kayit/seri_pvp4.bitti
