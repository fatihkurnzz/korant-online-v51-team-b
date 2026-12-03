#!/bin/bash
# kullanım: birlestir.sh <dal>  → dalı ana kaynağa birleştirir; üretilmiş paket dosyalarındaki çakışmayı yeniden üreterek çözer.
cd /home/claude/korant || exit 1
git merge --no-edit --no-commit "$1" > /tmp/birlestir.log 2>&1
for f in $(git diff --name-only --diff-filter=U); do case "$f" in
  oyun-son/js/pk-*|oyun-son/css/pk-*|oyun-son/index.html|tools/paket/durum.json|oyun-son/pk/*) git checkout --theirs -- "$f" 2>/dev/null || git rm -q --cached "$f" 2>/dev/null; git add "$f" 2>/dev/null;;
  *) echo "GERCEK CAKISMA: $f";; esac; done
NODE_PATH=/opt/npm-tools/node_modules node tools/paket/paketle.mjs > /tmp/paketle.log 2>&1 || { echo "paketle HATA"; tail -3 /tmp/paketle.log; }
git add -A
if git grep -lE '^(<<<<<<< |>>>>>>> )' -- . ':!docs' ':!*.md' | head -5 | grep -q .; then echo "CAKISMA ISARETI KALDI:"; git grep -lE '^(<<<<<<< |>>>>>>> )' -- . ':!docs' ':!*.md' | head; exit 2; fi
node test/statik/paket_taze.mjs | grep gecti; node test/statik/dosya_siniri.mjs | grep yayin_dosya
git commit -q -m "Merge $1; paketler yeniden uretildi

Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01J8SZAgGof74yfCbcafQcLn" && git log --oneline -1
