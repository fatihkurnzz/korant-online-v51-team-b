#!/bin/bash
# küçük hedefli doğrulama: blok 0, kademe 1, 16 yörünge
set -u
export NODE_PATH=/opt/korant-tools/node_modules:/opt/node22/lib/node_modules
DEPO=/home/user/korant-online-v51-team-b
S=/tmp/claude-0/s/333146627877/scratchpad/kucuk
for v in 0.10 0.12 0.13 0.14 0.15 0.16 0.17 0.18; do
  K=$S/kok_$v; rm -rf $K; mkdir -p $K $S/cikti_$v
  cp -r $DEPO/oyun-son/shared $K/shared
  sed -i "s/name: 'Bronz',  color: '#cd8a4a', cost: 500, yakut: true, days: 30, xp: 0.10,/name: 'Bronz',  color: '#cd8a4a', cost: 500, yakut: true, days: 30, xp: $v,/" $K/shared/content.js
  grep -c "days: 30, xp: $v," $K/shared/content.js > $S/cikti_$v/sed_denetim.txt
  for yol in sur agu otaci alaz yaran nisanci bozan boran; do for t in 0 1; do echo "$yol $t"; done; done | \
  xargs -P 4 -L 1 bash -c 'cd '$DEPO' && env -i PATH="$PATH" LC_ALL=C.UTF-8 TZ=UTC PATHS=$0 TIERS=1 SWAP_FACTION=$1 SEED_OFFSET=610000001 POLICY_CAP=70 DAYS=70 STOP_AT_65=1 node --experimental-default-type=module test/pve/EKONOMI_65.mjs '$K' > '$S/cikti_$v'/$0-$1.json 2> '$S/cikti_$v'/$0-$1.stderr; echo $? > '$S/cikti_$v'/$0-$1.rc'
  echo "$v bitti $(date +%T)" >> $S/durum.txt
done
echo TAMAM >> $S/durum.txt
