#!/bin/bash
# Tek komutla yeniden üretim: faz 1 (4 seviye, N=1000, OFF=991000000) -> analiz -> belirsiz seviyeler için faz 2 (OFF=992000000) -> analiz.
# Ham satırlar $HAM (varsayılan /home/claude/wt3/a_r28_ham) dizinine yazılır. Çalışma dizini: depo kökü (test/denge içinden koşturulur).
set -eu
D=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$D/../../.." && pwd); HAM=${HAM:-/home/claude/wt3/a_r28_ham}; export HAM
OUT=${OUT:-$ROOT/docs/fable/istatistik/r28_sinir_ham.json}
"$D/r28_sinir_calistir.sh" 1
python3 -I "$D/r28_sinir_analiz.py" "$HAM" "$OUT"
BEL=$(python3 -I -c "
import json;o=json.load(open('$OUT'));print(' '.join(k.split()[0][1:] for k,v in o['hucreler'].items() if v['faz1_N1000']['karar']=='belirsiz'))")
if [ -n "$BEL" ]; then LEVELS="$BEL" "$D/r28_sinir_calistir.sh" 2; python3 -I "$D/r28_sinir_analiz.py" "$HAM" "$OUT"; fi
