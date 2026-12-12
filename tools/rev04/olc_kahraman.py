#!/usr/bin/env python3
# REV04 kahraman savaş birimi: kimlik başına dönüşüm tablosu ölçümü (savaşta AYNI `kahraman:<halk>.<sınıf>.<cinsiyet>` 512×768 tam boyu
# kullanılır; yeni paket/türev yok). Çalıştır: python3 -I tools/rev04/olc_kahraman.py  → oyun-son/js/savas-birim2d.js içindeki KOLCU
# tablosunun satırlarını yazdırır (elle yapıştırılır; --denetle: dosyadaki tabloyla karşılaştırır, fark varsa çıkış 1).
# Satır: [düzlem boyu (dünya birimi; baş tepesi hedef boya gelecek biçimde), taban (ayak çizgisinin alttan oranı), yön (1 doğal sağa:
# düşman tarafında çevrilir · 2 cepheden: çevrilmez; gözle doğrulandı), baş tepesi (dünya birimi), gölge x (ayak bandı merkezi − 0,5),
# ayak bandı eni (tuval oranı)]
# Hedef boy: aynı kimliğin ESKİ bekleme pozunun görünür dünya boyu (2,72 × görünür oran; b2d-<halk>.js), [1,88; 2,04] aralığına
# sıkıştırılır (yeni figürler dik duruyor; eski kalan Savaşçı baş hizası ~1,98). Asa alevi/silah ucu baş tepesinden sayılmaz.
import base64, io, json, re, sys
from pathlib import Path
from PIL import Image
import numpy as np
DEPO = Path(__file__).resolve().parents[2]
OYUN = DEPO / 'oyun-son'
SN = {'rogue': 'suikastci', 'mage': 'buyucu', 'priest': 'sifaci'}
# baş ekseni x, baş tepesi y: kaynak 768 tuvalde (kanon_karakter.py BAS ile aynı)
BAS = {'sancak.rogue.m': (384, 27), 'sancak.rogue.f': (378, 33), 'sancak.mage.m': (403, 85), 'sancak.mage.f': (422, 76),
       'sancak.priest.m': (413, 32), 'sancak.priest.f': (394, 27), 'ocak.rogue.m': (384, 27), 'ocak.rogue.f': (394, 27),
       'ocak.mage.m': (403, 76), 'ocak.mage.f': (378, 78), 'ocak.priest.m': (407, 28), 'ocak.priest.f': (413, 27)}
YON = {'sancak.rogue.f': 1}  # gözle: hafif sağa dönük (çift hançer: çevirme zararsız); kalan 11 cepheden → çevrilmez (asa/kalkan eli yer değiştirmez)
s = (OYUN / 'js/rev04-dizin.js').read_text('utf8')
R4 = json.loads(s[s.index('{"s"'):s.rindex('}') + 1])
ikili = (OYUN / 'img/r4/kahraman.bin').read_bytes()
parca = {k: (o, n) for k, o, n in R4['p']['kahraman']['v']}
kanon = {x['k']: x for x in json.loads((DEPO / 'tools/rev04/kanon/kahraman.json').read_text('utf8'))}


def gor(im):
    a = np.array(im.getchannel('A')) > 40
    ys = np.where(a.any(1))[0]
    return a, int(ys[0]), int(ys[-1])


sat = []
for h in ('sancak', 'ocak'):
    js = (OYUN / f'js/b2d-{h}.js').read_text('utf8')
    B = json.loads(js[js.index('{"'):js.rindex('}') + 1])
    for c in ('rogue', 'mage', 'priest'):
        for g, gn in (('m', 'erkek'), ('f', 'kadin')):
            k = f'{h}.{c}.{g}'
            eski = Image.open(io.BytesIO(base64.b64decode(B[f'{SN[c]}-{gn}']['bekleme']))).convert('RGBA')
            _, t, b = gor(eski)
            hedef = min(2.04, max(1.88, 2.72 * (b - t + 1) / eski.height))
            o, n = parca['kahraman:' + k]
            im = Image.open(io.BytesIO(ikili[o:o + n])).convert('RGBA')
            a, t, b = gor(im)
            H, W = a.shape
            kr = kanon['kahraman:' + k]['kirp']
            bas_y = (BAS[k][1] - kr[1]) * H / (kr[3] - kr[1])  # baş tepesi (512×768 tuvalde)
            bas_oran = (b - bas_y) / H
            band = a[b - int((b - t + 1) * 0.05):b + 1]
            bx = np.where(band.any(0))[0]
            sat.append(f"  '{k}': [{hedef / bas_oran:.3f},{(H - 1 - b) / H:.4f},{YON.get(k, 2)},{hedef:.3f},{(bx[0] + bx[-1]) / 2 / W - 0.5:.3f},{(bx[-1] - bx[0] + 1) / W:.3f}],")
print('\n'.join(sat))
if '--denetle' in sys.argv:
    kod = (OYUN / 'js/savas-birim2d.js').read_text('utf8')
    eksik = [x for x in sat if x.strip() not in kod]
    if eksik:
        print('KOLCU FARKLI:', *eksik, sep='\n', file=sys.stderr)
        sys.exit(1)
    print('KOLCU tablosu olcumle ayni (12 satir)')
