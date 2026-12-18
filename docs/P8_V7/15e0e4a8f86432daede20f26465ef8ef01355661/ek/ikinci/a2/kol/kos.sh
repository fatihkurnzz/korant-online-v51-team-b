#!/bin/bash
cd "$(dirname "$0")"
export TZ=UTC LC_ALL=C.UTF-8
kos() { k=$1; shift; mkdir -p out/$k; echo "BASLA $k $(date -u +%FT%TZ)" >> zaman.log
  (cd $k && python3 test/pve/b2_h1_ledger_run.py ../out/$k ../out/$k/havuz.json --prepare-humans > ../out/$k/havuz.log 2>&1; echo "havuz rc=$?" >> ../zaman.log
   python3 test/pve/b2_h1_ledger_run.py ../out/$k ../out/$k/havuz.json --profiles-only --jobs 2 "$@" > ../out/$k/defter.log 2>&1; echo "defter $k rc=$? $(date -u +%FT%TZ)" >> ../zaman.log) ; }
kos SAT
kos PARCALA
for k in A1 A2 A3 A4; do kos $k --only low-0,low-1,low-2,low-3; done
echo BITTI >> zaman.log
