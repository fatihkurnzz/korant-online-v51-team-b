#!/bin/bash
cd /tmp/claude-0/s/333146627877/scratchpad/denge2/sic; t=$1; shift
env CIK=$PWD/ham/ TO=600 DB=iyi "$@" dotnet bin/Release/net8.0/donolc.dll dnpvp 0 1 12 _$t > ham/$t.log 2>&1 </dev/null; echo "$t $? $(date +%T)" >> ham/bitti.txt
