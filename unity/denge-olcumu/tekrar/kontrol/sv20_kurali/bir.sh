#!/bin/bash
# bir.sh <sic|kk> <etiket> ENV...
cd /tmp/claude-0/s/333146627877/scratchpad/denge2/$1; t=$2; shift 2
env CIK=/tmp/claude-0/s/333146627877/scratchpad/denge2/kk/ham/ TO=600 "$@" dotnet bin/Release/net8.0/donolc.dll dnpvp 0 1 12 _$t > ../kk/ham/$t.log 2>&1 </dev/null; echo "$t $? $(date +%T)" >> ../kk/ham/bitti.txt
