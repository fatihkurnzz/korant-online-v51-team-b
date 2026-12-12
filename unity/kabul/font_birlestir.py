#!/usr/bin/env python3
# oyun-son/fonts/*.woff2 (latin + latin-ext alt kümeleri ayrı dosyalar) → her ağırlık için tek TTF
#   → unity/KorantKesit/Assets/_Korant/Fonts/  (+ lisans dosyaları; metinler oyun-son/fonts lisanslarından ve fontun ad tablosundan)
# Gerekli: pip install fonttools brotli. Kullanım (depo kökünden): python3 unity/kabul/font_birlestir.py
import os, sys
from fontTools.ttLib import TTFont
from fontTools.merge import Merger, Options

KOK = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
SRC = os.path.join(KOK, 'oyun-son', 'fonts')
OUT = os.path.join(KOK, 'unity', 'KorantKesit', 'Assets', '_Korant', 'Fonts')
TMP = os.path.join(OUT, '.gecici~')  # "~" ile biten klasörü Unity içe aktarmaz
# Unity adı → kaynak (web'deki aile/ağırlık; oyun-son/css/fonts.css:4-13, v51-hud11.css:7-8)
CIFT = {
    'Cinzel-Bold':           'cinzel-{}-700',           # Cinzel 700
    'Cinzel-Black':          'cinzel-{}-900',           # Cinzel 900 (CSS 800 istekleri de bunu seçer)
    'SourceSerif4-Regular':  'source-serif-4-{}-400',   # "Inter" 400
    'SourceSerif4-SemiBold': 'source-serif-4-{}-600',   # "Inter" 600
    'SourceSerif4-Bold':     'source-serif-4-{}-700',   # "Inter" 800 (700 dosyası)
    'Roboto-Medium':         'roboto-{}-500',           # "K11 Sans" 500
}
os.makedirs(TMP, exist_ok=True)
for ad, k in CIFT.items():
    yollar = []
    for alt in ('latin', 'latin-ext'):
        t = TTFont(os.path.join(SRC, k.format(alt) + '-normal.woff2')); t.flavor = None
        p = os.path.join(TMP, alt + '.ttf'); t.save(p); yollar.append(p)
    a, b = TTFont(yollar[0]), TTFont(yollar[1])
    f = Merger(options=Options(drop_tables=['STAT', 'BASE'])).merge(yollar)
    f['name'] = a['name']  # ad/telif tablosu latin dosyasından aynen
    hedef = os.path.join(OUT, ad + '.ttf'); f.save(hedef)
    g = TTFont(hedef); cm = g.getBestCmap()
    eksik = (set(a.getBestCmap()) | set(b.getBestCmap())) - set(cm)
    gen = sum(1 for s in (a, b) for cp, gn in s.getBestCmap().items() if cp in cm and s['hmtx'][gn][0] != g['hmtx'][cm[cp]][0])
    if eksik or gen:
        sys.exit(f'{ad}: birleştirme hatası (eksik {len(eksik)}, genişlik farkı {gen})')
    print(f'{ad}.ttf {os.path.getsize(hedef)} bayt, {len(cm)} kod noktası')
for p in os.listdir(TMP):
    os.remove(os.path.join(TMP, p))
os.rmdir(TMP)

# ---- lisanslar (uydurma metin yok: oyun-son/fonts lisans dosyaları + fontun kendi telif satırı, ad tablosu ID 0) ----
ofl = open(os.path.join(SRC, 'OFL.txt'), encoding='utf-8').read()
cinzel = ofl.split('===== OFL-Cinzel.txt =====', 1)[1].split('===== OFL-Inter.txt =====', 1)[0].strip('\n') + '\n'
open(os.path.join(OUT, 'OFL-Cinzel.txt'), 'w', encoding='utf-8').write(cinzel)
open(os.path.join(OUT, 'OFL-Roboto.txt'), 'w', encoding='utf-8').write(open(os.path.join(SRC, 'LICENSE-Roboto.txt'), encoding='utf-8').read())
ss = open(os.path.join(SRC, 'OFL-SourceSerif4.txt'), encoding='utf-8').read()
govde = ss[ss.index('This Font Software is licensed'):]
telif = TTFont(os.path.join(SRC, 'source-serif-4-latin-400-normal.woff2'))['name'].getDebugName(0)
# oyun-son/fonts/OFL-SourceSerif4.txt ilk satırı yalnız "Google Inc." — telif satırı fontun ad tablosundan (ID 0) alınır
open(os.path.join(OUT, 'OFL-SourceSerif4.txt'), 'w', encoding='utf-8').write(telif + '\n\n' + govde)
print('lisanslar yazıldı')
