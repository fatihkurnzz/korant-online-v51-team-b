# python3 -I levha.py <cekim_dizini> <boyut> <cikti_onek> ekran... — çok ekranlı levha (her ekran: Elentha | Kragmir)
import sys, os
from PIL import Image, ImageDraw
cek, sz, outp = sys.argv[1:4]; names = sys.argv[4:]
w, h = map(int, sz.split('x')); s = 620 / w; tw, th = 620, int(h * s)
per = 5
for b in range(0, len(names), per):
    ch = names[b:b+per]
    can = Image.new('RGB', (tw * 2 + 8, (th + 16) * len(ch)), 'white'); d = ImageDraw.Draw(can)
    for i, n in enumerate(ch):
        for j, r in enumerate(('sancak', 'ocak')):
            p = f'{cek}/{n}_{r}_{sz}.jpg'; x = j * (tw + 8); y = i * (th + 16)
            d.text((x + 3, y + 2), f'{n} {r} {sz}', fill='black')
            if os.path.exists(p): can.paste(Image.open(p).convert('RGB').resize((tw, th)), (x, y + 16))
    can.save(f'{outp}_{sz}_{b//per}.jpg', quality=82)
