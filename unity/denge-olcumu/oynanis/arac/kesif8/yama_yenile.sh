#!/bin/bash
# agac/yama b klasöründen depodaki yamayı, arşivi ve özet listesini yeniler; yamayı tabana uygulayıp doğrular
S=/tmp/claude-0/s/333146627877/scratchpad; P=/tmp/claude-0/s/555753596084/scratchpad/Korant105; Y=$S/agac/yedek3/unity/yetenek-duzenleme; export TMPDIR=/dev/shm/k/tmp; cd $S/agac/yama
(cd b; find . -type f | while read f; do cmp -s $f $P/$f || echo "OYUNDAN FARKLI $f"; done)
git diff --no-index --binary a b | sed -E 's#^(diff --git )a/a/#\1a/#;s#^(diff --git a/[^ ]+ )b/b/#\1b/#;s#^diff --git a/b/#diff --git a/#;s#^--- a/a/#--- a/#;s#^\+\+\+ b/b/#+++ b/#' > /dev/shm/k/tmp/d.patch
D=/dev/shm/k/tmp/den; rm -rf $D; cp -r a $D; (cd $D; env -u GIT_DIR git init -q .; git apply --whitespace=nowarn /dev/shm/k/tmp/d.patch && rm -rf .git; diff -r . $S/agac/yama/b && echo YAMA_TAMAM); rm -rf $D
(cd b; find . -type f | sed 's#^\./##' | sort | tar cJf /dev/shm/k/tmp/d.tar.xz -T -); cp /dev/shm/k/tmp/d.patch $Y/oyun/degisiklik.patch; cp /dev/shm/k/tmp/d.tar.xz $Y/oyun/degisen_dosyalar.tar.xz
python3 -I - <<'E'
import json,os,hashlib,tarfile
S='/tmp/claude-0/s/333146627877/scratchpad/';A=S+'agac/yama/';Y=S+'agac/yedek3/unity/yetenek-duzenleme/'
h=lambda p:hashlib.sha256(open(p,'rb').read()).hexdigest() if os.path.exists(p) else None
fs=sorted({os.path.relpath(os.path.join(k,f),A+t) for t in'ab' for k,_,l in os.walk(A+t) for f in l})
y={f:{'once':h(A+'a/'+f),'sonra':h(A+'b/'+f)} for f in fs}; json.dump(y,open(Y+'oyun/dosyalar.json','w'),ensure_ascii=False,indent=1)
t=tarfile.open(Y+'oyun/degisen_dosyalar.tar.xz'); print(len(y),sum(hashlib.sha256(t.extractfile(m).read()).hexdigest()==y[m.name]['sonra'] for m in t if m.isfile()))
E
