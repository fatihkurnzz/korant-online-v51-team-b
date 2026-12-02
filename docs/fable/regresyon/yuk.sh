#!/usr/bin/env bash
# yuk.sh <k_yakici> <etiket> <zaman-asimi> komut... : k adet `node -e "for(;;){}"` calistirir, olc.sh ile olcer, yalniz kendi PID'lerini kapatir.
k=$1; shift; PIDS=()
trap 'for p in "${PIDS[@]}"; do kill $p 2>/dev/null; done' EXIT
for i in $(seq 1 $k); do node -e "for(;;){}" & PIDS+=($!); done; sleep 1
echo "yakici_pid=${PIDS[*]}" >> $(dirname "$0")/ham_kayit/yuk_pid.txt
"$(dirname "$0")/olc.sh" "$@"
