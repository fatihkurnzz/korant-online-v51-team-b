#!/usr/bin/env bash
# olc.sh <etiket> <zaman-asimi> komut... : duvar/kullanici/sistem sn + load average kaydi (ham_kayit/olc.tsv)
et=$1; to=$2; shift 2; D=$(dirname "$0")/ham_kayit; mkdir -p $D
l0=$(cut -d' ' -f1 /proc/loadavg); TIMEFORMAT='%R %U %S'
t=$( { time timeout $to "$@" >$D/$et.log 2>&1; echo $? >$D/$et.rc; } 2>&1 )
rc=$(cat $D/$et.rc); set -- $t
printf '%s\trc=%s\twall=%s\tuser=%s\tsys=%s\tcpu=%s\tload0=%s\tload1=%s\n' $et $rc $1 $2 $3 $(echo "$2+$3"|bc) $l0 $(cut -d' ' -f1 /proc/loadavg) | tee -a $D/olc.tsv
