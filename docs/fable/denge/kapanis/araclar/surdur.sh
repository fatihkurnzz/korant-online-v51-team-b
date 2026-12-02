#!/bin/bash
# kullanım: surdur.sh <betik> <desen>  → desenle eşleşen süreç yoksa betiği arka planda başlatır
pgrep -f "$2" > /dev/null || { rm -f /home/claude/korant_work/r28/kur/*.tmp /home/claude/korant_work/r28/nihai/*.tmp 2>/dev/null; (nohup "$1" > /dev/null 2>&1 &); echo yeniden; }
