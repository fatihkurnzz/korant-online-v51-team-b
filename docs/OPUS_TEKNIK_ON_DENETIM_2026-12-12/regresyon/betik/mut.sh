#!/bin/bash
# mut.sh <ad> <dosya(oyun-son/ göre)> <sed-ifadesi> <komut...> : kopyada mutasyon uygula, testi koş, geri al
M=/tmp/claude-0/s/123195740413/scratchpad/k-kos/_opus_denetim/mut; ad=$1; f=$M/$2; sedx=$3; shift 3
cp "$f" "$f.orig"; sed -i "$sedx" "$f"
if cmp -s "$f" "$f.orig"; then echo "MUTASYON UYGULANMADI"; rm "$f.orig"; exit 9; fi
echo "== $ad"; diff "$f.orig" "$f" | head -6 | cut -c1-200
(cd $M && "$@") > /tmp/claude-0/s/123195740413/scratchpad/k-kos/_opus_denetim/kanit/mut_$ad.log 2>&1; echo "RC=$?" | tee -a /tmp/claude-0/s/123195740413/scratchpad/k-kos/_opus_denetim/kanit/mut_$ad.log
mv "$f.orig" "$f"
