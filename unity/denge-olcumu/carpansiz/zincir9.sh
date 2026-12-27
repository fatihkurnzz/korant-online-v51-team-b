#!/bin/bash
# raporu kurar, sayfayı üretir, Astra paketine ve depoya koyar, denetler
set -e; S=/tmp/claude-0/s/333146627877/scratchpad; cd $S/denge2/hc; python3 rapor.py | head -2; cp CARPANSIZ_TESTLER.md ../; (cd ..; python3 sayfa.py CARPANSIZ_TESTLER.md ../CARPANSIZ_TESTLER.html "Korant çarpansız testler")
python3 - <<'P'
S='/tmp/claude-0/s/333146627877/scratchpad/'; f=S+'devir/belge/09_CARPANSIZ.md'; s=open(f).read(); r=open(S+'denge2/hc/CARPANSIZ_TESTLER.md').read(); i=s.index('Gizli çarpanlar kapatıldı ve') if 'Gizli çarpanlar kapatıldı ve' in s else s.index('Oyunun bütün gizli çarpanları'); bas=s[:i].rstrip()
n='**8. bölümden farkı:** orada düellonun "çarpan kapalı" sütunu yalnız `duelMultSpec`/`duelMult` tablosunu kapatır (Zırh Yaran %52). Burada bütün gizli ayarlar kapalıdır (Zırh Yaran %81).'
if n not in bas: bas+='\n\n'+n
open(f,'w').write(bas+'\n'+r[r.index('\n'):])
P
C=$S/devir/depo/unity/denge-olcumu/carpansiz; cp *.py *.sh CARPANSIZ_TESTLER.md $C/; rm -f $C/bak*.py $C/duz9.py $C/kon.py; cp a.md b_*.md $C/bolumler/; bash ../bitir9.sh
