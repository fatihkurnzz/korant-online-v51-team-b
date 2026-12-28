#!/bin/bash
# ham sonuçlar + ölçüm kaynakları → depo2/unity/denge-olcumu/alti-saat
A=/dev/shm/k/b6/depo2/unity/denge-olcumu/alti-saat; cd /dev/shm/k/b6; mkdir -p $A/arac/kosucu $A/arac/cozum $A/arac/rapor
cp /dev/shm/k/m/gsrc/*.cs /dev/shm/k/m/gsrc/*.csproj $A/arac/ 2>/dev/null; cp /dev/shm/k/yol/{Etk,Oyn,Politika,Cekirdek,Dok2}.cs $A/arac/kosucu/; cp *.sh *.py $A/arac/kosucu/ 2>/dev/null; cp an2/*.py an2/*.json an2/yapi.txt an2/stat.txt $A/arac/cozum/ 2>/dev/null; cp /tmp/claude-0/s/333146627877/scratchpad/denge6/*.py /tmp/claude-0/s/333146627877/scratchpad/denge6/PLAN.md $A/arac/rapor/ 2>/dev/null
for k in h/dusuk h/kont sec_low h/sic h/sevbst h/gen h/sev h/dort h/cps et et_hepsi et_bonus et_taki et_silah kosu kosu_oto kosu_comert sec_all; do [ -d $k ] || continue; tar -cf - $k | xz -6 -T2 > $A/ham_$(echo $k | tr / _).tar.xz; done
cp /dev/shm/k/m/gsrc_d/Don.cs $A/arac/Don_bst.cs; cp /tmp/claude-0/s/333146627877/scratchpad/denge6/rapor6.taslak.md $A/arac/rapor/; cp yapi_*.txt $A/arac/cozum/ 2>/dev/null
cat ilerleme.txt low_ilerleme.txt > $A/ilerleme.txt; du -sh $A; ls -la $A | awk '{print $5,$9}'
