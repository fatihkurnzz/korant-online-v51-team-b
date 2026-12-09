#!/usr/bin/env python3
"""V51 HUD v11 (2737/2739) — parça üretici.

Kaynak: kullanıcı onaylı referanslar (2737.jpg Elentha, 2739.jpg Kragmir; 1536x864) ve Gemini v11.1 temiz arka planları.
Yöntem: referans ile temiz arka plan arasındaki farktan her HUD bileşeninin RGBA parçası çıkarılır (katı gövde + yumuşak gölge
için en küçük alfa), bileşenin üstündeki YAZILAR ve SAYILAR parçadan silinir (inpaint) — oyunda bunları canlı DOM yazısı çizer.
Referans görüntüsü ekrana yapıştırılmaz; parça yalnız çerçeve/ikon/levha sanatıdır.

Çıktı: oyun-son/js/v51-hud11-{sancak,ocak}.js (WebP base64) ve oyun-son/css/v51-hud11-geo.css (parça kutuları, referans pikseli × --ku).
Kullanım: python3 -I tools/hud11/uret.py <paket_kökü> [--onizleme <dizin>]
"""
import base64, json, sys
from pathlib import Path
import cv2
import numpy as np

KOK = Path(__file__).resolve().parents[2]
PAKET = Path(sys.argv[1])
ONIZ = Path(sys.argv[sys.argv.index('--onizleme') + 1]) if '--onizleme' in sys.argv else None
RW, RH = 1536, 864
IRK = {'sancak': ('elentha', 2737), 'ocak': ('kragmir', 2739)}

# ---- bileşen tablosu: ad -> (x0, y0, x1, y1, çapa, [silinecek yazı kutuları], seçenekler) ; referans pikseli ----
NAV_X = [650, 752, 853, 955, 1056, 1157]
NAV_AD = ['karakter', 'canta', 'ansiklopedi', 'gorev', 'klan', 'kervan']


def tablo(irk):
    s = irk == 'sancak'
    T = {}
    if s:
        T['kart'] = (10, 8, 440, 182, 'tl', [(165, 42, 222, 76), (194, 80, 308, 107), (385, 81, 403, 104), (198, 122, 293, 147), (77, 141, 103, 161)], {'delik': (90, 93, 46, [(90, 132), (109, 142), (109, 161), (90, 171), (71, 161), (71, 142)])})
        T['menu'] = (46, 186, 136, 262, 'tl', [], {})
        T['sandik'] = (48, 304, 134, 367, 'tl', [], {})
        T['sure'] = (50, 365, 130, 396, 'tl', [(63, 370, 117, 391)], {})
        T['akce'] = (996, 44, 1123, 88, 'tr', [(1033, 53, 1091, 79)], {})
        T['enerji'] = (1123, 44, 1253, 88, 'tr', [(1153, 53, 1221, 79)], {})
        T['yakut'] = (1253, 44, 1348, 88, 'tr', [(1287, 53, 1314, 79)], {})
        T['posta'] = (1354, 42, 1402, 86, 'tr', [], {'nokta': (1389, 52, 9.5, 1377.5)})
        T['nokta'] = (1378, 41, 1401, 64, 'tr', [], {'daire': (1389, 52, 9.5)})
        T['kupa'] = (1403, 42, 1450, 86, 'tr', [], {})
        T['ayar'] = (1450, 42, 1498, 86, 'tr', [], {})
        T['hava'] = (1342, 90, 1492, 138, 'tr', [(1361, 101, 1412, 127), (1413, 99, 1441, 129), (1442, 101, 1473, 127)], {})
        T['ay'] = (1413, 99, 1441, 129, 'tr', [], {'yalniz_parlak': 1})
    else:
        T['kart'] = (10, 6, 440, 170, 'tl', [(161, 41, 251, 70), (192, 79, 338, 102), (381, 80, 400, 102), (191, 118, 278, 139), (78, 122, 102, 141)], {'delik': (90, 86, 43, [(90, 116), (104, 124), (106, 140), (90, 150), (74, 140), (76, 124)])})
        T['menu'] = (44, 184, 138, 259, 'tl', [], {})
        T['sandik'] = (44, 304, 138, 378, 'tl', [], {})
        T['sure'] = (52, 375, 128, 402, 'tl', [(74, 380, 106, 398)], {})
        T['akce'] = (996, 38, 1122, 82, 'tr', [(1031, 47, 1090, 73)], {})
        T['enerji'] = (1122, 38, 1244, 82, 'tr', [(1154, 47, 1211, 73)], {})
        T['yakut'] = (1244, 38, 1346, 82, 'tr', [(1278, 47, 1312, 73)], {})
        T['posta'] = (1354, 38, 1401, 82, 'tr', [], {'nokta': (1390, 48, 9.5, 1376.5)})
        T['nokta'] = (1379, 37, 1402, 60, 'tr', [], {'daire': (1390, 48, 9.5)})
        T['kupa'] = (1403, 38, 1450, 82, 'tr', [], {})
        T['ayar'] = (1450, 38, 1498, 82, 'tr', [], {})
        T['hava'] = (1180, 84, 1335, 128, 'tr', [(1200, 94, 1250, 119), (1255, 92, 1283, 121), (1284, 94, 1316, 119)], {})
        T['ay'] = (1255, 92, 1283, 121, 'tr', [], {'yalniz_parlak': 1})
    cy = 0 if s else 2  # Kragmir alt şerit 2 px aşağıda
    T['sohbet'] = (16, 766 + cy, 616, 850 + cy, 'bl', [(80, 793 + cy, 557, 824 + cy)], {})
    T['sekme-a'] = (100, 728, 204, 776 + cy, 'bl', [(122, 742, 184, 768)], {})
    for i, (x0, x1, tx0, tx1) in enumerate([(200, 292, 228, 262), (294, 386, 314, 364), (386, 478, 406, 456)]):
        T[f'sekme-p{i + 2}'] = (x0, 730, x1, 772 + cy, 'bl', [(tx0, 743, tx1, 768)], {})
    for i, x in enumerate(NAV_X):
        T['nav-' + NAV_AD[i]] = (x, 745, x + 92, 838, 'br', [], {'nav': 1, 'rozet': i in (0, 3)})
    T['rozet'] = (1010, 746, 1048, 784, 'br', [(1020, 754, 1038, 776)], {'daire': (1029, 764.8, 16.3)})
    T['savas'] = (1256, 748, 1524, 842, 'br', [(1368, 779, 1478, 816)], {})
    T['deneme'] = (1306, 720, 1474, 756, 'br', [(1325, 728, 1458, 749)], {})
    return T


def yukle(irk):
    ad, no = IRK[irk]
    ref = cv2.imread(str(PAKET / 'docs' / 'referanslar' / f'{no}.jpg'))
    bg = cv2.resize(cv2.imread(str(PAKET / 'assets' / 'backgrounds' / f'bg_{ad}.webp')), (RW, RH), interpolation=cv2.INTER_AREA)
    assert ref.shape == (RH, RW, 3)
    return ref, bg


def mat(ref, bg):
    """Katı gövde maskesi + en küçük alfa. Döner: alfa (0..1 float), katı (bool)."""
    d = np.abs(ref.astype(np.int16) - bg.astype(np.int16)).max(axis=2).astype(np.uint8)
    db = cv2.GaussianBlur(d, (5, 5), 0)
    m = (db > 22).astype(np.uint8) * 255
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
    # delikleri doldur (levha içleri)
    cnt, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    kati = np.zeros_like(m)
    for c in cnt:
        if cv2.contourArea(c) >= 120:
            cv2.drawContours(kati, [c], -1, 255, -1)
    kati = cv2.erode(kati, np.ones((3, 3), np.uint8))
    r, b = ref.astype(np.float32), bg.astype(np.float32)
    # yumuşak gölge: yalnız koyulaşma, yalnız katı gövdenin yakınında (ağaç/taş dokusundaki JPEG gürültüsü parçaya girmesin)
    koyu = np.clip((b - r) / np.maximum(b, 8), 0, 1).min(axis=2)
    koyu = cv2.GaussianBlur(koyu, (9, 9), 0)
    yakin = cv2.GaussianBlur(cv2.dilate(kati, np.ones((13, 13), np.uint8)), (9, 9), 0).astype(np.float32) / 255
    amin = koyu * yakin
    amin[amin < 0.14] = 0
    a = np.maximum(cv2.GaussianBlur(kati, (3, 3), 0).astype(np.float32) / 255, np.clip(amin, 0, 1))
    return a, kati > 0


def yazi_sil(img, kutu, x0, y0):
    """Kutudaki parlak yazı piksellerini levha zemininden ayırıp siler."""
    a, b, c, d = kutu
    a, c = a - x0, c - x0
    b, d = b - y0, d - y0
    h, w = img.shape[:2]
    a, b, c, d = max(a, 0), max(b, 0), min(c, w), min(d, h)
    bol = img[b:d, a:c]
    g = cv2.cvtColor(bol, cv2.COLOR_BGR2GRAY)
    zemin = cv2.medianBlur(cv2.morphologyEx(g, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8)), 15)
    renk = bol.astype(np.int16).max(axis=2) - bol.astype(np.int16).min(axis=2)
    renkz = cv2.medianBlur(renk.astype(np.uint8), 15).astype(np.int16)
    m = (((g.astype(np.int16) - zemin) > 16) | ((renk - renkz) > 40)).astype(np.uint8) * 255
    m = cv2.dilate(m, np.ones((5, 5), np.uint8))
    tam = np.zeros((h, w), np.uint8)
    tam[b:d, a:c] = m
    return cv2.inpaint(img, tam, 4, cv2.INPAINT_TELEA)


def nav_alt_serit(ref, alfa):
    """Klan karosunun alt şeridi (yazı altında kalan çerçeve kenarı) — bütün karolara şablon. Göreli: x 0..92, y 78..93 (referans 823..838)."""
    x0 = NAV_X[4]
    s = ref[823:838, x0:x0 + 92].copy()
    a = alfa[823:838, x0:x0 + 92].copy()
    # Klan yazısı x 1076..1126 → göreli 20..70: temiz sütun (göreli 17) ile doldur
    for dst in (s, a):
        dst[:, 18:74] = dst[:, 17:18]
    a[11:, :] = 0  # çerçevenin altı sahne
    # Ortak karo kalıbı: 6 karonun alfa en küçüğü (her biri 1 px genişletilmiş) → karoya özgü sahne farkı (su birikintisi parıltısı vb.) parçaya girmez;
    # rozetsiz 4 karonun renk ortancası → rozetin altındaki temiz çerçeve.
    kalip = np.min([cv2.dilate(alfa[745:838, x:x + 92], np.ones((3, 3), np.uint8)) for x in NAV_X], axis=0)
    orta = np.median([ref[745:838, NAV_X[i]:NAV_X[i] + 92] for i in (1, 2, 4, 5)], axis=0).astype(np.uint8)
    return s, a, kalip, orta


def parca(irk, ad, tanim, ref, bg, alfa, serit):
    x0, y0, x1, y1, capa, yazilar, sec = tanim
    img = ref[y0:y1, x0:x1].copy()
    a = alfa[y0:y1, x0:x1].copy()
    if sec.get('nav'):
        img[78:93, :], a[78:93, :] = serit[0], serit[1]
        a[:6, :] *= 0  # üstte komşu sahne
        a[:78, :] = np.minimum(a[:78, :], serit[2][:78, :])
        if sec.get('rozet'):  # rozet ayrı parça: rozet dairesinin altı — üstte ortak çerçeve (ortanca), içte simgenin devamı (inpaint)
            yy, xx = np.mgrid[0:93, 0:92]
            cx, cy = 1029 - NAV_X[3], 765 - 745
            d = (np.hypot(xx - cx, yy - cy) <= 21).astype(np.uint8)
            ust = (d > 0) & ((yy < 14) | (xx >= 81))
            img[ust] = serit[3][ust]
            ic = ((d > 0) & (yy >= 14) & (xx < 81)).astype(np.uint8) * 255
            img = cv2.inpaint(img, ic, 5, cv2.INPAINT_TELEA)
            a[:78, :] = serit[2][:78, :]
    for k in yazilar:
        img = yazi_sil(img, k, x0, y0)
    if 'delik' in sec:
        cx, cy, r, alti = sec['delik']
        yy, xx = np.mgrid[y0:y1, x0:x1]
        d = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2)
        delik = np.clip(r - d + 0.5, 0, 1)
        hx = np.zeros(a.shape, np.uint8)
        cv2.fillPoly(hx, [np.array([(px - x0, py - y0) for px, py in alti], np.int32)], 255)
        delik[hx > 0] = 0
        a = a * (1 - delik)
    if 'nokta' in sec:  # posta: kırmızı nokta ayrı parça; altındaki zarf köşesi sol köşenin aynası
        cx, cy, r, eks = sec['nokta']
        yy, xx = np.mgrid[y0:y1, x0:x1]
        ic = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2) <= r + 5
        ay_x = np.clip(np.round(2 * eks - xx).astype(int) - x0, 0, x1 - x0 - 1)
        img[ic] = img[yy[ic] - y0, ay_x[ic]]
        a[ic] = a[yy[ic] - y0, ay_x[ic]]
    if 'daire' in sec:
        cx, cy, r = sec['daire']
        yy, xx = np.mgrid[y0:y1, x0:x1]
        a = np.clip(r - np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2) + 0.5, 0, 1).astype(np.float32)
    if sec.get('yalniz_parlak'):
        g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY).astype(np.float32)
        zemin = cv2.medianBlur(cv2.morphologyEx(g.astype(np.uint8), cv2.MORPH_OPEN, np.ones((9, 9), np.uint8)), 15).astype(np.float32)
        a = np.clip((g - zemin - 10) / 40, 0, 1)
    rgba = np.dstack([img, np.clip(a * 255, 0, 255).astype(np.uint8)])
    return rgba


def main():
    geo = ['/* OTOMATİK ÜRETİLİR (tools/hud11/uret.py) — elle düzenleme. Parça kutuları: referans pikseli (1536x864) × --ku. */']
    ozet = {}
    for irk in ('sancak', 'ocak'):
        ref, bg = yukle(irk)
        alfa, kati = mat(ref, bg)
        serit = nav_alt_serit(ref, alfa)
        T = tablo(irk)
        paket = {}
        kur = np.zeros((RH, RW, 4), np.uint8) if ONIZ else None
        for ad, tanim in T.items():
            rgba = parca(irk, ad, tanim, ref, bg, alfa, serit)
            ok, buf = cv2.imencode('.webp', rgba, [cv2.IMWRITE_WEBP_QUALITY, 96])
            assert ok
            paket[ad] = base64.b64encode(buf.tobytes()).decode()
            x0, y0, x1, y1, capa = tanim[:5]
            geo.append(f'html.k11[data-faction="{irk}"] .k11-{ad}{{--x:{x0};--y:{y0};--w:{x1 - x0};--h:{y1 - y0};--img:var(--k11-{ad})}}')
            if ONIZ is not None:
                kur[y0:y1, x0:x1] = np.where(rgba[:, :, 3:4] > kur[y0:y1, x0:x1, 3:4], rgba, kur[y0:y1, x0:x1])
        js = '// OTOMATİK ÜRETİLİR (tools/hud11/uret.py) — elle düzenleme. V51 HUD v11 parçaları (2737/2739 referanslarından; yazısız).\nexport default ' + json.dumps(paket, separators=(',', ':')) + ';\n'
        (KOK / 'oyun-son' / 'js' / f'v51-hud11-{irk}.js').write_text(js)
        ozet[irk] = {'parca': len(paket), 'bayt': len(js)}
        if ONIZ is not None:
            ONIZ.mkdir(parents=True, exist_ok=True)
            a = kur[:, :, 3:4].astype(np.float32) / 255
            cv2.imwrite(str(ONIZ / f'kur_{irk}.png'), (kur[:, :, :3] * a + bg * (1 - a)).astype(np.uint8))
            dama = np.indices((RH, RW)).sum(axis=0) // 8 % 2 * 60 + 90
            cv2.imwrite(str(ONIZ / f'parca_{irk}.png'), (kur[:, :, :3] * a + dama[:, :, None] * (1 - a)).astype(np.uint8))
    (KOK / 'oyun-son' / 'css' / 'v51-hud11-geo.css').write_text('\n'.join(geo) + '\n')
    print(json.dumps(ozet))


main()
