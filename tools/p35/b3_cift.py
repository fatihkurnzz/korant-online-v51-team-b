#!/usr/bin/env python3
"""B3 puanlama çifti: üstte P35 referansı, altta gerçek oyun çekimi (880x406).
Kullanım: b3_cift.py <referans_kök> <çekim_dizini> <çıktı_dizini>"""
import sys, os, json
from PIL import Image, ImageDraw
ref, cek, out = sys.argv[1:4]; os.makedirs(out, exist_ok=True); W = 1000; adlar = []
for h, r in (('Elentha', 'sancak'), ('Kragmir', 'ocak'), ('Ortak', 'sancak')):
    for f in sorted(os.listdir(os.path.join(ref, h))):
        ad = f[:-4]; ekran = ad if h == 'Ortak' else ad[:-len(h) - 1]
        g = os.path.join(cek, f'{ekran}_{r}_880x406.jpg')
        if not os.path.exists(g): print('EKSIK', g); continue
        a = Image.open(os.path.join(ref, h, f)).convert('RGB'); b = Image.open(g).convert('RGB')
        a = a.resize((W, round(a.height * W / a.width))); b = b.resize((W, round(b.height * W / b.width)))
        o = Image.new('RGB', (W, a.height + b.height + 44), 'white'); d = ImageDraw.Draw(o)
        d.text((6, 4), 'UST: P35 REFERANS', fill='black'); o.paste(a, (0, 20)); d.text((6, a.height + 26), 'ALT: OYUN (880x406 gercek cekim)', fill='black'); o.paste(b, (0, a.height + 44))
        o.save(os.path.join(out, ad + '.jpg'), quality=82); adlar.append(ad)
json.dump(sorted(adlar), open(os.path.join(out, 'liste.json'), 'w')); print(len(adlar))
