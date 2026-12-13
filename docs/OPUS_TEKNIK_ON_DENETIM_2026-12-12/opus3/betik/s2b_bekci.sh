#!/usr/bin/env bash
# OPUS3-S2b: test/bekci.mjs (calistir.sh adım 3/4) alt sürecin çıkış kodunu aktarıyor mu? bash s2b_bekci.sh <kopya_kök> <kanıt.tsv>
set -u; B="$1/test/bekci.mjs"; OUT="$2"; printf 'senaryo\trc\n' > "$OUT"
k(){ node "$B" --cpu 0 --durgun "${3:-120}" --tavan 0 --ad opus3 -- bash -c "$2" >/dev/null 2>&1; printf '%s\t%s\n' "$1" "$?" >> "$OUT"; }
k "exit 0 → 0" 'exit 0'; k "exit 3 → 3" 'exit 3'; k "SIGKILL (beklenen 128)" 'kill -9 $$'; k "askı 2 sn durgun → 124" 'sleep 30' 2
node "$B" --cpu 0 --durgun 120 --tavan 0 --ad opus3 -- bash -c 'kill -9 $$' 2>&1 | tail -2 >> "$OUT"
