#!/bin/bash
# derler ve çalışan kopyayı ayrı klasöre koyar: der.sh <ad>
cd /tmp/claude-0/s/333146627877/scratchpad/denge2/gt; dotnet build donolc.csproj -c Release -m:1 -nodeReuse:false -p:UseSharedCompilation=false -v:q 2>&1 | grep -E "error|Elapsed" | sort -u | head; mkdir -p calis/$1; cp bin/Release/net8.0/donolc* calis/$1/; ls calis/$1 | wc -l
