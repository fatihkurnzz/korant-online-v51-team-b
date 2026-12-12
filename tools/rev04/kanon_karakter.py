#!/usr/bin/env python3
# esleme/karakter.json (ajan D analizi) + entegratör kararları → kanon/kahraman.json (paket `kahraman`: tam boy + büst + yüz)
# ve kanon/kisi.json (paket `kisi`: npc + yoldaş + rozet). Çalıştır: python3 -I tools/rev04/kanon_karakter.py  (sonra paketle.py)
# Kararlar (12.12.2026):
#  - 4 Savaşçı tam boyu/büstü ESKİ kalır (kılıç+kalkan kuralı; teslim çift elli silahlı, iki kadında alfa bozuk) → kanona GİRMEZ.
#  - Tam boy: kare 768 kaynak, 2:3 kutuyla kırpılıp 512×768'e oturtulur (ayak hizası altta sabit pay); yeni BOX bu betikle ölçülür
#    ve js/karakter-png.js BOX4'e yazılır (betik çıktısı; --kutu ile yalnız yazdırır).
#  - Büst (V15 portre yuvası, 3:4): aynı full_768 kaynağının üst bölümü (baş ekseni elle ölçüldü: BAS).
#  - Yüz: 256 kaynak, pişmiş taş çerçeve içe kırpılır → 176 (arayüz kendi çerçevesini çizer).
#  - NPC/yoldaş/rozet hükümleri aşağıdaki tablolarda; eski kalanlar ESKI sözlüğünde gerekçesiyle (esleme/karakter_eski_kalan.json).
import io, json, sys
from pathlib import Path
from PIL import Image
D = Path(__file__).resolve().parent
KOK = Path('/tmp/claude-0/s/333146627877/scratchpad/rev04/kok')
import os
KOK = Path(os.environ.get('REV04_KOK', str(KOK)))
d = json.loads((D / 'esleme/karakter.json').read_text('utf8'))
by = {x['oyun_kimligi']: x for x in d}
goreli = lambda p: p.replace('<KOK>/', '')


def bbox(im, es=40):
    a = im.getchannel('A').point(lambda v: 255 if v > es else 0)
    return a.getbbox()


# baş ekseni x ve baş tepesi y (768 tuvalde; föyden elle + sütun taramasıyla)
BAS = {'sancak.rogue.m': (384, 27), 'sancak.rogue.f': (378, 33), 'sancak.mage.m': (403, 85), 'sancak.mage.f': (422, 76),
       'sancak.priest.m': (413, 32), 'sancak.priest.f': (394, 27), 'ocak.rogue.m': (384, 27), 'ocak.rogue.f': (394, 27),
       'ocak.mage.m': (403, 76), 'ocak.mage.f': (378, 78), 'ocak.priest.m': (407, 28), 'ocak.priest.f': (413, 27)}
ESKI = {}
kah, kutu = [], {}
for x in d:
    k = x['oyun_kimligi']
    if x['tur'] == 'kahraman':
        if '.warrior.' in k:
            ESKI[k] = 'Savaşçı kılıç+kalkan kuralı: teslim çift elli silahlı' + (' + alfa bozuk' if k.endswith('.f') else '') + ' → tam boy ve büst eski grafikte'
            continue
        src = KOK / goreli(x['turevler']['768'])
        im = Image.open(src).convert('RGBA')
        x0, y0, x1, y1 = bbox(im)
        bw = max(512, (x1 - x0) + 12)
        bw += bw % 2
        bh = bw * 3 // 2
        cx = (x0 + x1) // 2
        b = y1 + round(14 * bh / 768)
        kirp = [cx - bw // 2, b - bh, cx + bw // 2, b]
        out = im.crop(tuple(kirp)).resize((512, 768), Image.LANCZOS)
        kutu[k] = list(bbox(out))
        kah.append({'k': 'kahraman:' + k, 'paket': 'kahraman', 'kaynak': goreli(x['turevler']['768']), 'sha256': x['turev_sha256']['768'],
                    'kirp': kirp, 'boyut': [512, 768], 'kalite': 88, 'hukum': x['hukum'], 'not': 'tam boy 512×768'})
        hx, ht = BAS[k]
        t = max(0, ht - 22)
        kah.append({'k': 'kahraman:bust.' + k, 'paket': 'kahraman', 'kaynak': goreli(x['turevler']['768']), 'sha256': x['turev_sha256']['768'],
                    'kirp': [hx - 138, t, hx + 138, t + 368], 'kalite': 88, 'hukum': x['hukum'], 'not': 'büst 276×368 (V15 portre yuvası)'})
    elif x['tur'] == 'yuz':
        kah.append({'k': 'yuz:' + k, 'paket': 'kahraman', 'kaynak': goreli(x['kaynak']), 'sha256': x['sha256'],
                    'kirp': [17, 17, 239, 239], 'boyut': [176, 176], 'kalite': 88, 'hukum': x['hukum'], 'not': 'taş çerçeve içe kırpıldı'})
if '--kutu' in sys.argv:
    print('BOX4 =', json.dumps(kutu, separators=(',', ':')))
    sys.exit(0)
(D / 'kanon/kahraman.json').write_text(json.dumps(kah, ensure_ascii=False, indent=0) + '\n', 'utf8')
print(len(kah), 'kahraman paketi satırı')
print('BOX4 =', json.dumps(kutu, separators=(',', ':')))
try:
    import kanon_kisi  # noqa: F401  (aynı dizin; kisi paketini ve eski kalan listesini yazar)
    kanon_kisi.yaz(d, by, ESKI)
except ImportError:
    pass
(D / 'esleme/karakter_eski_kalan.json').write_text(json.dumps([{'oyun_kimligi': k, 'neden': v} for k, v in ESKI.items()], ensure_ascii=False, indent=1) + '\n', 'utf8')
