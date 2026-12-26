#!/bin/bash
# yedekle.sh <kayıt dosyası> <commit başlığı> ; DEVAM.md önceden düzenlenmiş olmalı
A=/tmp/claude-0/s/333146627877/scratchpad/agac; P=/tmp/claude-0/s/555753596084/scratchpad/Korant105; Y=$A/yedek3/unity/yetenek-duzenleme
cd $A/yama; (cd b; find . -type f) | while read f; do cp "$P/$f" "b/$f"; done
git diff --no-index --binary a b | sed -E 's#^(diff --git )a/a/#\1a/#;s#^(diff --git a/[^ ]+ )b/b/#\1b/#;s#^diff --git a/b/#diff --git a/#;s#^--- a/a/#--- a/#;s#^\+\+\+ b/b/#+++ b/#' > $Y/oyun/degisiklik.patch
rm -rf $A/den; cp -r a $A/den; cd $A/den; git init -q .; git apply $Y/oyun/degisiklik.patch 2>/dev/null; rm -rf .git; diff -r . ../yama/b && echo YAMA_TAMAM || exit 1; rm -rf $A/den
(cd $A/yama/b; tar cJf $Y/oyun/degisen_dosyalar.tar.xz Assets); cp $A/site/* $Y/sayfa/; cp $A/dok/Guc.cs $A/yedekle.sh $Y/arac/
python3 -I - "$1" <<'E' || exit 1
import json,hashlib,sys,re
A='/tmp/claude-0/s/333146627877/scratchpad/agac/';Y=A+'yedek3/unity/yetenek-duzenleme/';r=[]
for l in open(sys.argv[1]):
    i=l.find('{')
    if i>=0:
        o=json.loads(l[i:])
        if 'data' in o:r.append({k:o[k] for k in('data','id','updatedAt','version')})
assert r
json.dump(r,open(Y+'duzenlemeler.json','w'),ensure_ascii=False,indent=1)
j=json.load(open(Y+'oyun/dosyalar.json'))
for k in j:j[k]['sonra']=hashlib.sha256(open(A+'yama/b/'+k,'rb').read()).hexdigest()
json.dump(j,open(Y+'oyun/dosyalar.json','w'),ensure_ascii=False,indent=1)
s=open(Y+'DEVAM.md').read();s=re.sub(r'o anki \d+ kaydın','o anki %d kaydın'%len(r),s);open(Y+'DEVAM.md','w').write(s);print(len(r),'kayıt')
E
cd /home/user/korant-online-v51-team-b; B=claude/korant-online-v51-delivery-ix3sco; git fetch -q origin $B; H=$(git rev-parse FETCH_HEAD)
export GIT_INDEX_FILE=$A/idx3; rm -f $GIT_INDEX_FILE; git read-tree $H; git --work-tree=$A/yedek3 add -f unity/yetenek-duzenleme; T=$(git write-tree); git diff --stat $H $T | tail -9
C=$(git commit-tree $T -p $H -m "$2

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01J8SZAd6nZWdqBADz3B3qSp"); git push origin $C:refs/heads/$B 2>&1 | tail -1
