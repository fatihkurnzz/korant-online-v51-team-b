# python3 -I yanyana.py <ref_kok> <cekim_dizini> <cikti_dizini> [ekran...]
# Ekran başına 2×2: üst sıra Elentha (referans | oyun 880×406), alt sıra Kragmir.
import sys, os, glob
from PIL import Image, ImageDraw
ref, cek, out = sys.argv[1:4]; os.makedirs(out, exist_ok=True)
names = sys.argv[4:] or sorted({os.path.basename(f)[:-len('_Elentha.jpg')] for f in glob.glob(ref + '/Elentha/*.jpg')})
SZ = os.environ.get('SZ', '880x406'); H = 340
def fit(path, h=H):
    if not os.path.exists(path): im = Image.new('RGB', (int(h*16/9), h), (90, 0, 0)); ImageDraw.Draw(im).text((10, 10), 'YOK ' + os.path.basename(path), fill='white'); return im
    im = Image.open(path).convert('RGB'); return im.resize((int(im.width * h / im.height), h))
for n in names:
    rows = []
    for halk, r in (('Elentha', 'sancak'), ('Kragmir', 'ocak')):
        rp = f'{ref}/Ortak/{n}.jpg' if n.startswith('Ortak_') else f'{ref}/{halk}/{n}_{halk}.jpg'
        rows.append([fit(rp), fit(f'{cek}/{n}_{r}_{SZ}.jpg')])
    W = max(sum(i.width for i in row) + 8 for row in rows)
    can = Image.new('RGB', (W, (H + 16) * 2), 'white'); d = ImageDraw.Draw(can)
    for y, row in enumerate(rows):
        x = 0
        for k, im in enumerate(row):
            d.text((x + 3, y * (H + 16) + 2), (['REF', 'OYUN ' + SZ][k]) + (' Elentha' if y == 0 else ' Kragmir') + '  ' + n, fill='black')
            can.paste(im, (x, y * (H + 16) + 16)); x += im.width + 8
    can.save(f'{out}/{n}_{SZ}.jpg', quality=85)
