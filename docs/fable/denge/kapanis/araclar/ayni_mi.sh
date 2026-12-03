#!/bin/bash
# kullanım: ayni_mi.sh <kökA(oyun-son)> <kökB(oyun-son)> <çıktı>  → her seviye için R28 küçük örnek (N=4) çıktılarının sha256'sı; AYNI/FARKLI
cd /home/claude/korant/test/denge; : > "$3"
for L in $(seq 12 65); do a=$(LEVEL=$L N=4 OFF=989600000 node r28_actual.mjs "$1" 2>/dev/null | sha256sum | cut -c1-16); b=$(LEVEL=$L N=4 OFF=989600000 node r28_actual.mjs "$2" 2>/dev/null | sha256sum | cut -c1-16); [ "$a" = "$b" ] && echo "$L AYNI $a" >> "$3" || echo "$L FARKLI $a $b" >> "$3"; done
echo BITTI >> "$3"
