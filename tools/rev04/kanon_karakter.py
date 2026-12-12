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
        # baş payı: V15 portre yuvalarının CSS kadrajı (VS object-position Elentha %12–14 / Kragmir %26–30, Meydan scale 1.3) başı
        # Elentha'da tuvalin ~%13'ünde, Kragmir'de ~%19'unda bekler → üstte saydam pay bırakılır (kırpım tuval dışına taşabilir)
        t = ht - (70 if k.startswith('ocak') else 48)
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
# ---- paket `kisi`: NPC + yoldaş + rozet ----
kisi = []
T = lambda x, t: (goreli(x['turevler'][t]), x['turev_sha256'][t])
# NPC: yalnız mevcut kişiyle aynı kişi olarak okunan ve kesimi temiz (ya da beyaz_temizle ile düzelen) olanlar
NPC_ESKI = {'edran': 'kimlik kopuk (genç kral → yaşlı, sivri kulaklı kral)', 'volgar': 'kimlik kopuk (taçlı yaşlı kral → boynuzlu başbuğ)',
            'maelis': 'rol/kimlik uyumsuz (iksirci → yaşlı kâtip)', 'corin': 'opak beyaz blok + sivri kulak (Elentha insan)',
            'nessa': 'kimlik uyumsuz (küçük kız → yetişkin)', 'bran': 'kimlik uyumsuz (erkek çocuk → yaşlı asker)',
            'lira': 'kimlik kayması (izci prenses → rahibe)', 'thrak': 'kimlik kayması (hafif izci → ağır zırhlı muhafız)'}
for k in ('halvor', 'yashka'):  # diyalog portresi 528×704 (3:4): tam boyun üst bölümü + pencere başlığı büstü
    x = by[k]
    kay, h = T(x, '768')
    im = Image.open(KOK / kay).convert('RGBA')
    x0, y0, x1, y1 = bbox(im)
    cx = (x0 + x1) // 2
    kisi.append({'k': 'npc:' + k, 'paket': 'kisi', 'kaynak': kay, 'sha256': h, 'kirp': [cx - 264, max(0, y0 - 8), cx + 264, max(0, y0 - 8) + 704], 'kalite': 88, 'hukum': x['hukum'], 'not': 'diyalog portresi 528×704'})
    kay, h = T(x, 'portre256')
    kisi.append({'k': 'npc:' + k + '-yuz', 'paket': 'kisi', 'kaynak': kay, 'sha256': h, 'hukum': x['hukum'], 'not': 'pencere başlığı büstü (bayt aynı)'})
for k, temiz in (('npc_silahci', True), ('npc_zirhci', True), ('npc_takici', False)):
    x = by[k]
    kay, h = T(x, 'portre256')
    e = {'k': 'npc:' + k + '-yuz', 'paket': 'kisi', 'kaynak': kay, 'sha256': h, 'kalite': 90, 'hukum': x['hukum'], 'not': 'satıcı büstü 256'}
    if temiz:
        e['beyaz_temizle'] = True
        e['not'] += ' (kol-gövde arası opak beyaz artık temizlendi)'
    kisi.append(e)
for k, v in NPC_ESKI.items():
    ESKI[k] = v
for x in d:
    if x['tur'] == 'npc' and x['oyun_kimligi'].startswith('(yeni)'):
        ESKI[x['oyun_kimligi']] = 'kanonikte yok; oyunda bu kişiye ait tek kare figür/portre yuvası yok ya da iki halk eşliği/kesim kusurlu → bağlanmadı'
# Yoldaşlar (Ahır kartı/vitrin): saydam tam gövde 512; kart zemini CSS (html.r4c-yoldas)
YOLDAS = {'elentha_at': None, 'elentha_sahin': None, 'elentha_aslan': None, 'kragmir_kurt': None, 'kragmir_domuz': None, 'kragmir_ejder': None}
for k in YOLDAS:
    x = by[k]
    kay, h = T(x, '512')
    kisi.append({'k': 'yoldas:' + k, 'paket': 'kisi', 'kaynak': kay, 'sha256': h, 'hukum': x['hukum'], 'not': 'tam gövde 512 (bayt aynı)'})
# Uzmanlık rozetleri: alaz (alev + şimşek: öbür Büyücü yolunun elementi) ve boran (buz ≠ yıldırım) eski yedekte → Büyücü çifti tutarlı kalır
ROZET_ESKI = {'boran': 'rozet buz, yol yıldırım (UYUMSUZ)', 'alaz': 'rozette alev + şimşek: şimşek öbür Büyücü yolunun (Boran) elementi; Boran eski kaldığından çift tutarlılığı için eski'}
for k in ('sur', 'yaran', 'agu', 'nisanci', 'otaci', 'bozan'):
    x = by[k]
    kay, h = T(x, '256')
    e = {'k': 'rozet:' + k, 'paket': 'kisi', 'kaynak': kay, 'sha256': h, 'hukum': x['hukum'], 'not': 'rozet 256 (bayt aynı)'}
    if k == 'otaci':  # rozet tuvalin %18'i: görünür kutuya kare kırpım
        bx = bbox(Image.open(KOK / kay).convert('RGBA'))
        c0, c1, r = (bx[0] + bx[2]) // 2, (bx[1] + bx[3]) // 2, max(bx[2] - bx[0], bx[3] - bx[1]) // 2 + 6
        e.update(kirp=[c0 - r, c1 - r, c0 + r, c1 + r], kalite=92, **{'not': 'rozet: görünür kutuya kare kırpım (kaynakta tuvalin %18\'i)'})
    kisi.append(e)
ESKI.update(ROZET_ESKI)
(D / 'kanon/kisi.json').write_text(json.dumps(kisi, ensure_ascii=False, indent=0) + '\n', 'utf8')
print(len(kisi), 'kisi paketi satırı')
(D / 'esleme/karakter_eski_kalan.json').write_text(json.dumps([{'oyun_kimligi': k, 'neden': v} for k, v in ESKI.items()], ensure_ascii=False, indent=1) + '\n', 'utf8')
