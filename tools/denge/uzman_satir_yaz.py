#!/usr/bin/env python3
"""SPEC=1 çıktısındaki (tek ya da birkaç seviye) MEYDAN_UZMAN satırlarını bir meydan-denge.js dosyasına yazar (yalnız o seviyeler).
Kullanım: python3 -I tools/denge/uzman_satir_yaz.py SPEC_CIKTI.json HEDEF/meydan-denge.js [SPEC_CIKTI2.json ...]
Deneme kalibrasyonu içindir (4 referans seviye); 54 seviyelik tam yazım ana oturumun işidir."""
import json,sys,re
hedef=sys.argv[2]; s=open(hedef).read()
a=s.index("export const MEYDAN_UZMAN = "); b=s.index("\n} };",a)
blok=s[a:b]
for f in [sys.argv[1]]+sys.argv[3:]:
    d=json.load(open(f))
    for L,v in d['table'].items():
        row=json.dumps(v['row'],separators=(',',':'))
        pat=re.compile(r"^  %s: \[.*\],$"%L, re.M)
        assert len(pat.findall(blok))==1, L
        blok=pat.sub(lambda m:"  %s: %s,"%(L,row), blok)
        print('yazıldı L%s'%L)
open(hedef,'w').write(s[:a]+blok+s[b:])
