#!/bin/bash
# Olumsuz kontrol: Motor kaynağını geçici boz, SinirTest'i koş, geri al.
set -u
W=/tmp/claude-0/s/333146627877/scratchpad/aj2
M=$W/unity/KorantKesit/Assets/Scripts/Motor
export TMPDIR=/tmp/claude-0/s/333146627877/scratchpad/aj2tmp
kos() { # $1 ad, $2 dosya, $3 python değişikliği (eski|||yeni)
  python3 - "$2" "$3" <<'PY'
import sys
p,deg=sys.argv[1],sys.argv[2]; eski,yeni=deg.split('|||')
s=open(p).read(); assert eski in s, eski; open(p,'w').write(s.replace(eski,yeni,1))
PY
  (cd $W/unity/tools/SinirTest && nice -n 19 dotnet build -c Release -v q 2>&1 | grep -E "rror\(s\)" ; nice -n 19 dotnet bin/Release/net8.0/SinirTest.dll > $TMPDIR/nk-$1.log 2>&1; echo "NK $1 çıkış $?")
  grep -E "HATA|^KALDI|SONUÇ|Kontrol:" $TMPDIR/nk-$1.log | head -8
  (cd $W && git checkout -- "$2")
}
kos aktar $M/YerelDunya.cs 'if(!motor.BosDunya() || AktarimEngelli) return AktarimSonucu.Dolu;|||if(AktarimEngelli) return AktarimSonucu.Dolu;'
kos sakla $M/KayitKurtarma.cs 'var eskiler = MevcutlariSakla(kok);
                string json|||var eskiler = new List<string>();
                string json'
kos esya $M/YerelDunya.cs 'if(string.IsNullOrEmpty(kaynak) || simdi!=kaynak) return (null,simdi);|||if(string.IsNullOrEmpty(kaynak)) return (null,simdi);'
kos bom $M/WebKaydi.cs 'int atla=bellek.Length>=3|||int atla=0*(bellek.Length>=3?1:0); _=bellek.Length>=3'
kos menu $M/DunyaMotoru.Menuler.cs "} else if(data.starter?.action==='free-bag-buy') {|||} else if(data.starter?.action==='free-bag-buy-x') {"
kos yaz $M/YerelDunya.cs 'depo.Yaz(yeni,ilkAktarim);|||if(!(islem is Func<DunyaSonucu>)) depo.Yaz(yeni,ilkAktarim);'
(cd $W && git status --short)
