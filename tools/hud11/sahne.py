#!/usr/bin/env python3
"""V51 HUD v11 — başkent sahnesi (OTOMATİK çıktı: oyun-son/sahneler/baskent_<halk>_v11.webp).
Paketteki temiz arka plan (1920x1080) referanstan ayrı büyütülmüş bir görsel: HUD'suz sahne alanlarında bile referansla SSIM'i %83–91.
Bu araç sahneyi iki kaynaktan birleştirir: HUD / etiket / yazı OLMAYAN her yerde referansın kendi sahnesi (2737 / 2739),
HUD ve etiketlerin ALTINDA paketteki temiz arka plan. Referanstaki hiçbir HUD parçası, etiket ya da yazı sahneye girmez
(maske: iki görselin alçak frekans farkı; çıktı ayrıca denetlenir).
Kullanım: python3 -I tools/hud11/sahne.py <paket_kökü> [--onizleme <dizin>]"""
import sys, cv2, numpy as np
from pathlib import Path
KOK = Path(__file__).resolve().parents[2]; PAKET = Path(sys.argv[1])
ONIZ = Path(sys.argv[sys.argv.index('--onizleme') + 1]) if '--onizleme' in sys.argv else None
for irk, rf, bgf, cikti in (('sancak', '2737.jpg', 'bg_elentha.webp', 'baskent_elentha_v11.webp'), ('ocak', '2739.jpg', 'bg_kragmir.webp', 'baskent_kragmir_v11.webp')):
    bg = cv2.imread(str(PAKET / 'assets' / 'backgrounds' / bgf)); H, W = bg.shape[:2]
    ref = cv2.resize(cv2.imread(str(Path(__file__).parent / 'referans' / rf)), (W, H), interpolation=cv2.INTER_LANCZOS4)
    B = lambda x, s: cv2.GaussianBlur(x.astype(np.float32), (0, 0), s)
    d = np.abs(B(ref, 5) - B(bg, 5)).max(axis=2)                      # alçak frekans farkı: ince doku farkı silinir, HUD/etiket kalır
    d2 = np.abs(ref.astype(np.int16) - bg.astype(np.int16)).max(axis=2).astype(np.float32)
    m = ((d > 9) | (B(d2, 2) > 46)).astype(np.uint8) * 255
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    cnt, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE); k = np.zeros_like(m)
    for c in cnt:
        if cv2.contourArea(c) >= 150: cv2.drawContours(k, [c], -1, 255, -1)
    k = cv2.dilate(k, np.ones((7, 7), np.uint8))
    a = cv2.GaussianBlur(k, (0, 0), 2.5).astype(np.float32)[..., None] / 255   # 1 = temiz arka plan (HUD altı), 0 = referans sahnesi
    # Alt menü etiketlerinin karoların ALTINA taşan kısmı (referans y 838..864): burada HUD gövdesi yok, yalnız yazı var →
    # temiz plaka yerine referans sahnesi, yazı pikselleri komşu sahneden doldurulur (inpaint); yazıyı oyunda canlı DOM çizer.
    f = W / 1536; y0, x0, x1 = int(844 * f), int(632 * f), int(1262 * f)
    bant = ref[y0 - 12:, x0:x1].copy(); db = d2[y0 - 12:, x0:x1]
    yz = ((db > 30) & (bant.max(axis=2) > bg[y0 - 12:, x0:x1].max(axis=2))).astype(np.uint8) * 255; yz[:12] = 0
    yz = cv2.dilate(yz, np.ones((9, 9), np.uint8)); bant = cv2.inpaint(bant, yz, 6, cv2.INPAINT_TELEA)
    ref = ref.copy(); ref[y0:, x0:x1] = bant[12:]; g = np.ones((H - y0, x1 - x0), np.float32)
    g[:6] = np.linspace(0, 1, 6)[:, None]; g[:, :8] *= np.linspace(0, 1, 8)[None]; g[:, -8:] *= np.linspace(1, 0, 8)[None]
    a[y0:, x0:x1, 0] *= (1 - g)
    # Alt HUD parçalarının ÜSTÜ: alçak frekans maskesi parça üst kenarının üstünde düzensiz kabarıp HUD'suz sahneyi de temiz plakaya çeviriyordu.
    # Parça kutusunun (uret.py tablo) üst kenarının 2 px üstünde maske düz çizgiyle biter (5 px geçiş); kutunun içine girilmez, HUD pikseli sahneye geçmez.
    cy = 0 if irk == 'sancak' else 2
    for xa, xb, ust in ((644, 1254, 745), (104, 198, 728), (204, 474, 730), (486, 608, 766 + cy), (24, 92, 766 + cy)):   # alt menü karoları · etkin sekme · öteki sekmeler · sohbet levhası (sekmelerin sağı / solu)
        ya, yb, xa, xb = int((ust - 45) * f), int((ust - 2) * f), int(xa * f), int(xb * f); yr = int((ust - 7) * f)
        r = np.clip((np.arange(ya, yb, dtype=np.float32) - yr) / (yb - yr), 0, 1)[:, None] * np.ones((1, xb - xa), np.float32)
        r[:, :10] = np.maximum(r[:, :10], np.linspace(1, 0, 10)[None]); r[:, -10:] = np.maximum(r[:, -10:], np.linspace(0, 1, 10)[None])
        a[ya:yb, xa:xb, 0] *= r
    out = (bg * a + ref * (1 - a)).round().clip(0, 255).astype(np.uint8)
    cv2.imwrite(str(KOK / 'oyun-son' / 'sahneler' / cikti), out, [cv2.IMWRITE_WEBP_QUALITY, 92])
    print(irk, 'HUD altı oranı %.1f%%' % (100 * (k > 0).mean()), (KOK / 'oyun-son' / 'sahneler' / cikti).stat().st_size, 'bayt')
    if ONIZ: ONIZ.mkdir(parents=True, exist_ok=True); cv2.imwrite(str(ONIZ / f'maske_{irk}.png'), cv2.resize(k, (960, 540))); cv2.imwrite(str(ONIZ / f'sahne_{irk}.jpg'), cv2.resize(out, (1280, 720)))
